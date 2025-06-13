// app/api/route.ts
import { supabase } from '@/lib/supabase'
import { NextResponse } from 'next/server'
import {convertInputsToSupabaseDate, convertTo12HourFormatArabic, getDayNameInArabic} from '../check/helpers/checkHelpers'
import { da } from 'date-fns/locale';
import { fetchPaymentsOptions } from "@/utils/group/group";
import { initDepositPayment, initManualDepositPayment } from "@/utils/payments/payments";
import { link } from 'fs';
import {isSlotNeedDeposit, fetchSlotNeedDepositData} from './helpers'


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
  let depositPrice = null
  let totalPrice = null

  try{
    const response = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL}/api/check`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });
    
    
    const data = await response.json();

    pricing = data.pricing

    depositPrice = data.depositPrice
    totalPrice = data.totalPrice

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

  const playerAndFieldData = await fetchSlotNeedDepositData(payload.phone, payload.tableId, payload.groupId)
  const isPlayerBlocked = playerAndFieldData.isPlayerBlocked

  if(isPlayerBlocked && !payload.isAdmin){
    return NextResponse.json({message: 'تم حظرك'}, {status: 400})
  }
  
  const needDeposit = isSlotNeedDeposit(playerAndFieldData) && !payload.isAdmin
  //
  if(needDeposit && !payload.isManualDeposit){

    const paymentOptions = await fetchPaymentsOptions(payload.groupId)

    if(paymentOptions == null){
      return NextResponse.json({message: 'لم يتم العثور علي بوابة دفع خاصة بالملعب'}, {status: 400})
    }

    const slot = await addSlot(payload.tableId, payload.name, payload.phone, payload.day, payload.from, payload.to, payload.groupId, totalPrice, depositPrice , needDeposit)

    
    if(paymentOptions.type == "sync_sha7nawy"){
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
      const slotData = {
        "group_id": payload.groupId,
        "bookable_id": payload.tableId,
        "deposite_price": depositPrice,
        "client_phone": payload.phone,
        "id": slot?.id,
      }

      if(paymentOptions.type == "auto"){
        const payment = await initDepositPayment(slotData, paymentOptions.name, paymentOptions)
        return NextResponse.json({ success: true, data: slotData, link: payment.redirectUrl, duration: payment.valid_duration, needDeposit });
      }else{
        const payment = await initManualDepositPayment(slotData)
        return NextResponse.json({ success: true, data: slotData, link: `${process.env.NEXT_PUBLIC_SITE_URL}/manual_payment/${payment}`, needDeposit });
      }//
    }
    
  }else{

    const slot = await addSlot(payload.tableId, payload.name, payload.phone, payload.day, payload.from, payload.to, payload.groupId, totalPrice, depositPrice , needDeposit)

    const slotData = {
        "group_id": payload.groupId,
        "bookable_id": payload.tableId,
        "deposite_price": depositPrice,
        "client_phone": payload.phone,
        "id": slot?.id,
    }
    // deposit with 0$
    const payment = await initManualDepositPayment(slotData)
    
    return NextResponse.json({ success: true, data: slotData, link: `${process.env.NEXT_PUBLIC_SITE_URL}/booking?paymentId=${payment}`, needDeposit });

    //return NextResponse.json({ message: `تم اضافة الحجز بنجاح من ${convertTo12HourFormatArabic(payload.from)} الي ${convertTo12HourFormatArabic(payload.to)} يوم ${getDayNameInArabic(payload.day)} ${payload.day}` })
  }
}


async function addSlot(tableId, name, phone, day, from, to, groupId, price ,depositPrice, needDeposit = false){
  const {fromTimestamp, toTimestamp} = convertInputsToSupabaseDate(day,from, to)
  const {data, error} = await supabase.from('Slots').insert([{field_id: tableId, name: name, phone: phone, from: fromTimestamp, to: toTimestamp, group_id: groupId, status: needDeposit? 'pending' : 'confirmed', deposit: needDeposit, price: price, deposite_price: depositPrice, total_price: price}]).select();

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
