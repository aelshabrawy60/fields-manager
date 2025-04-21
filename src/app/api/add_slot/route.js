// app/api/route.ts
import { supabase } from '@/lib/supabase'
import { NextResponse } from 'next/server'
import {convertInputsToSupabaseDate, convertTo12HourFormatArabic, getDayNameInArabic} from '../check/helpers/checkHelpers'
import { da } from 'date-fns/locale';

export async function POST(request) {

  let body;

  try {
    body = await request.json()
  } catch (error) {
      return NextResponse.json({ 
          error: "Invalid request body",
          details: "Request body must be valid JSON"
      }, { status: 400 })
  }

  // Validate required parameters
  const requiredParams = ['day', 'currentDate', 'from', 'to', 'tableId', 'name', 'phone', 'groupId']
  const missingParams = requiredParams.filter(param => !body[param])

  if (missingParams.length > 0) {
    return NextResponse.json({ 
        error: "Missing required parameters",
        details: `Missing: ${missingParams.join(', ')}`
    }, { status: 400 })
  
  }

  
  
  const payload = body
  // check if its avaliabel

  // DST EGYPT GMT +2 -> GMT +3
  if(payload.day == "25-04-2025" && payload.from == "00:00"){
    return NextResponse.json({message: 'هذا الموعد غير متاح بسبب تغيير الساعة'}, {status: 401})
  }


  let pricing = null

  try{
    const response = await fetch('https://fields-manager-five.vercel.app/api/check', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });
    
    
    const data = await response.json();
    pricing = data.pricing

    console.log("checked", data)
    if(response.status == 400){
      return NextResponse.json({message: data.message}, { status: 400 })
    }else if(response.ok){
      if(!data.message){
        return NextResponse.json({message: 'الموعد مشغول'}, {status: 400})
      }
    }else{
      return NextResponse.json({message: data.message}, {status: 400})
    }

  }catch(err){
    return NextResponse.json({message: err}, {status: 500});
  }

  // add slot
  
  const slot = await addSlot(payload.tableId, payload.name, payload.phone, payload.day, payload.from, payload.to, payload.groupId, calculateSlotPrice(timeDifference(payload.from, payload.to), pricing ,payload.from) ,payload.needDeposit)

  if(payload.needDeposit && !payload.isManualDeposit){
    const response = await fetch('https://fields-manager-five.vercel.app/api/create_down_payment', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        phone: payload.phone,
        groupId: payload.groupId,
        fieldId: payload.tableId,
        slotId: slot?.id,
        slotDuration: timeDifference(payload.from, payload.to),
      })
    });

    const data = await response.json();

    let message = `✅ تم إضافة الحجز بنجاح!  
    📅 التاريخ: يوم ${getDayNameInArabic(payload.day)} ${payload.day}  
    ⏰ من: ${convertTo12HourFormatArabic(payload.from)}  
    ⏳ إلى: ${convertTo12HourFormatArabic(payload.to)}`

    message += "\n\n💳 لتأكيد الحجز، يرجى دفع العربون عن طريق فودافون كاش من خلال الرابط التالي:"

    if (response.status == 200) {
      const transaction_id = data.id;
      const duration = data.duration;
      
      message += `\n🔗 ${process.env.NEXT_PUBLIC_SITE_URL}/downpayments/${transaction_id}`;
      message += `\n⏳ لديك ${duration} دقائق لإتمام الدفع قبل إلغاء الحجز.`

      return NextResponse.json({ message: message , link: `${process.env.NEXT_PUBLIC_SITE_URL}/downpayments/${transaction_id}`, duration: data.duration});
    } else {
      return NextResponse.json({ message: `❌ ${data.message}` }, { status: 400 });
    }
  }else{
    return NextResponse.json({ message: `تم اضافة الحجز بنجاح من ${convertTo12HourFormatArabic(payload.from)} الي ${convertTo12HourFormatArabic(payload.to)} يوم ${getDayNameInArabic(payload.day)} ${payload.day}` })
  }
}


async function addSlot(tableId, name, phone, day, from, to, groupId, price ,needDeposit = false, isManualDeposit = false){
  const {fromTimestamp, toTimestamp} = convertInputsToSupabaseDate(day,from, to)
  const {data, error} = await supabase.from('Slots').insert([{field_id: tableId, name: name, phone: phone, from: fromTimestamp, to: toTimestamp, group_id: groupId, status: needDeposit? 'pending' : 'confirmed', deposit: needDeposit, price: price}]).select();
  if(error){
    console.log(error)
  }

  if(data){
    console.log(data)

    return data[0]
  }
  return null
  
}

function timeDifference(from, to) {
  const [fromHours, fromMinutes] = from.split(":").map(Number);
  const [toHours, toMinutes] = to.split(":").map(Number);
  
  const fromTime = fromHours + fromMinutes / 60;
  const toTime = toHours + toMinutes / 60;
  
  let difference = toTime - fromTime;
  if (difference < 0) {
      difference += 24; // Handle cross-night scenarios
  }
  
  return difference;
}


function calculateSlotPrice(duration, pricing, from){
  const hourPrice = extractHourPrice(from, pricing)
  return duration * hourPrice
}

function extractHourPrice(from, pricing) {
  if(pricing == null){
    return 0
  }
  // Parse the input hour to get the numeric hour value
  const [hours, minutes] = from.split(':').map(Number);
  const inputHour = hours + (minutes / 60);
  
  // Check each pricing range
  for (const range of pricing) {
    let fromHour = range.from;
    let toHour = range.to;
    
    // Handle ranges that cross midnight
    if (toHour < fromHour) {
      // This range crosses midnight
      // Check if input hour is between from and 24 OR between 0 and to
      if (inputHour >= fromHour || inputHour <= toHour) {
        return range.price;
      }
    } else {
      // Regular range (doesn't cross midnight)
      if (inputHour >= fromHour && inputHour < toHour) {
        return range.price;
      }
    }
  }
  
  // If no matching range is found, return the price from the first range
  return pricing[0].price;
}