// app/api/route.ts
import { supabase } from '@/lib/supabase'
import { NextResponse } from 'next/server'
import {convertInputsToSupabaseDate, convertTo12HourFormatArabic, getDayNameInArabic} from '../check/helpers/checkHelpers'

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

  try{
    const response = await fetch('https://fields-manager-five.vercel.app/api/check', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });
    
    
    const data = await response.json();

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
  
  await addSlot(payload.tableId, payload.name, payload.phone, payload.day, payload.from, payload.to, payload.groupId)
  return NextResponse.json({ message: `تم اضافة الحجز بنجاح من ${convertTo12HourFormatArabic(payload.from)} الي ${convertTo12HourFormatArabic(payload.to)} يوم ${getDayNameInArabic(payload.day)} ${payload.day}` })
}


async function addSlot(tableId, name, phone, day, from, to, groupId){
  const {fromTimestamp, toTimestamp} = convertInputsToSupabaseDate(day,from, to)
  const {data, error} = await supabase.from('Slots').insert([{field_id: tableId, name: name, phone, phone, from: fromTimestamp, to: toTimestamp, group_id: groupId}])
  if(error){
    console.log(error)
  }
  console.log(data)
}