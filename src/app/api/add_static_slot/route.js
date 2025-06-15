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

  const requiredParams = ['day', 'currentDate', 'from', 'to', 'tableId', 'name', 'phone', 'groupId']
  const missingParams = requiredParams.filter(param => {
    const value = body[param];
    // Check for undefined, null, or empty string, but allow 0 and false as valid values
    return value === undefined || value === null || value === '';
  });

  if (missingParams.length > 0) {
    return NextResponse.json({ 
        error: "Missing required parameters",
        details: `Missing: ${missingParams.join(', ')}`
    }, { status: 400 })
  }

  
  
  const payload = body
  // check if its avaliabel

  const dayCode = payload.day
  const NextDayDate = getNextDayDate(payload.day, payload.occurrenceOffset)
  payload.day = NextDayDate
  payload.isAdmin = true

  try{
    const response = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL}/api/check`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    
    const data = await response.json();

    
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

    console.log("err", err)
    return NextResponse.json({message: err}, {status: 500});
  }

  // add slot
  
  const result = await addStaticSlot(payload.tableId, payload.name, payload.phone, dayCode, payload.from+":00", payload.to+":00", payload.groupId, payload)

  if(!result){
    return NextResponse.json({ message: `false` }, {status: 400})
  }
  return NextResponse.json({ message: `تم تثبيت الحجز بنجاح` }, {status: 200})
}


async function addStaticSlot(tableId, name, phone, day, from, to, groupId, payload){
  const {data, error} = await supabase.from('StaticSlots').insert([{field_id: tableId, name: name, phone, phone, from: from, to: to, group_id: groupId, day: day, start_date: convertDateFormat(payload.day)}])
  if(error){
    console.log(error)
    return false
  }
  
  console.log(data)
  return true
}

function getNextDayDate(dayCode, occurrenceOffset = 0) {

   console.log("ofsset" , occurrenceOffset)
    // Validate input
    if (dayCode < 0 || dayCode > 6 || !Number.isInteger(dayCode)) {
      throw new Error("Day code must be an integer between 0 and 6");
    }
    
    if (occurrenceOffset < 0 || !Number.isInteger(occurrenceOffset)) {
      throw new Error("Occurrence offset must be a non-negative integer");
    }
    
    // Get current date
    const today = new Date();
    
    // Get the current day of the week (0-6)
    const currentDayCode = today.getDay();
    
    // Calculate days until the next occurrence of the specified day
    let daysUntilNext = dayCode - currentDayCode;
    
    // If the day has already passed this week, add 7 days to get next week's occurrence
    if (daysUntilNext <= 0) {
      daysUntilNext += 7;
    }
    
    // Add additional weeks based on the occurrenceOffset
    daysUntilNext += (occurrenceOffset * 7);
    
    // Create a new date by adding the calculated days
    const nextDate = new Date(today);
    nextDate.setDate(today.getDate() + daysUntilNext);
    
    // Format the date as "DD-MM-YYYY"
    const day = String(nextDate.getDate()).padStart(2, '0');
    const month = String(nextDate.getMonth() + 1).padStart(2, '0'); // +1 because months are 0-indexed
    const year = nextDate.getFullYear();
    
    return `${day}-${month}-${year}`;
}


function convertDateFormat(dateString) {
    // Split the input date string by the hyphen
    const parts = dateString.split('-');
    
    // Check if we have exactly 3 parts
    if (parts.length !== 3) {
      throw new Error('Invalid date format. Expected DD-MM-YYYY.');
    }
    
    // Extract day, month, and year
    const day = parts[0];
    const month = parts[1];
    const year = parts[2];
    
    // Validate parts
    if (day.length !== 2 || month.length !== 2 || year.length !== 4) {
      throw new Error('Invalid date format. Expected DD-MM-YYYY.');
    }
    
    // Return the date in YYYY-MM-DD format
    return `${year}-${month}-${day}`;
  }
  
  // Example usage
  const inputDate = '26-02-2025';
  const formattedDate = convertDateFormat(inputDate);
  console.log(formattedDate); // Outputs: 2025-02-26