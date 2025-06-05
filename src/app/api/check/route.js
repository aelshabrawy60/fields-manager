import { supabase } from '@/lib/supabase'
import { NextResponse } from 'next/server'

import {
    isTimeSlotAvailable,
    convertInputsToSupabaseDate,
    isWithinOperatingHours,
    isDateWithinBookingWindow,
    isReservationTimeAllowed,
    checkIfSlotInThePast
} from './helpers/checkHelpers'

// Utility function for timing operations
const timeOperation = async (name, operation) => {
  const start = performance.now()
  try {
    const result = await operation()
    const end = performance.now()
    console.log(`${name} took ${(end - start).toFixed(2)}ms`)
    return result
  } catch (error) {
    const end = performance.now()
    console.log(`${name} failed after ${(end - start).toFixed(2)}ms`)
    throw error
  }
}

export async function POST(request) {
    const totalStart = performance.now()

    // Parse body parameters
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
    const requiredParams = ['day', 'currentDate', 'from', 'to', 'tableId']
    const missingParams = requiredParams.filter(param => !body[param])
    

    if (missingParams.length > 0) {
        return NextResponse.json({ 
            error: "Missing required parameters",
            details: `Missing: ${missingParams.join(', ')}`
        }, { status: 400 })
    }

    const { day, currentDate, from, to, tableId, ignores, isAdmin} = body
    
    const {fromTimestamp, toTimestamp} = convertInputsToSupabaseDate(day, from, to)

    if(!isAdmin){
        if(checkIfSlotInThePast(currentDate, fromTimestamp)){
            return NextResponse.json({message: "لا يمكنك حجز معاد من الماضي"}, {status: 400})
        }
    }
    
    // Fetch all required data in parallel
    const [slotsData, staticSlotsData, fieldsData] = await timeOperation(
        'Parallel Database Queries',
        () => Promise.all([
            supabase.from('Slots').select('from, to, id').eq("field_id", tableId),
            supabase.from("StaticSlots").select("from, to, day, canceld_days, start_date").eq("field_id", tableId),
            supabase.from('Fields').select('*').eq("id", tableId)
        ])
    )

    // Check for any database errors
    if (slotsData.error || staticSlotsData.error || fieldsData.error) {
        const totalEnd = performance.now()
        console.log(`Total execution time: ${(totalEnd - totalStart).toFixed(2)}ms`)
        return NextResponse.json({ 
            error: "Database error occurred",
            details: slotsData.error || staticSlotsData.error || fieldsData.error
        }, { status: 500 })
    }


    const res = isReservationTimeAllowed(
        fromTimestamp,
        toTimestamp,
        fieldsData.data[0].min_charge,
        fieldsData.data[0].max_charge,
        fieldsData.data[0].min_unit
    ) // minCharge, maxCharge, minUnit


    if(!res.value){
        return NextResponse.json({message: res.message}, {status: 400})
    }
    // Check operating hours first since it's a pure function (no DB call)
    const isWithinHours = isWithinOperatingHours(from, to, fieldsData.data[0].working_from, fieldsData.data[0].working_to)
    
    if(!isWithinHours && from != to && fieldsData.data[0].working_from != fieldsData.data[0].working_to) {
        const totalEnd = performance.now()
        console.log(`Total execution time: ${(totalEnd - totalStart).toFixed(2)}ms`)
        return NextResponse.json({message: "ليست ضمن ساعات العمل"}, { status: 400 })
    }
    

    if(!isAdmin){
        // Check booking window
        const isWithinWindow = await timeOperation(
            'Booking Window Check',
            () => isDateWithinBookingWindow(day, currentDate, fieldsData.data[0].available_to)
        )
        
        if(!isWithinWindow) {
            const totalEnd = performance.now()
            console.log(`Total execution time: ${(totalEnd - totalStart).toFixed(2)}ms`)
            return NextResponse.json({message: "لا يمكنك حجز في هذا اليوم بعد"}, { status: 400 })
        }
    }
    


    // igoners the slots if we are editing it
    if(ignores){
        const index = slotsData.data.findIndex(item => item.id == ignores);
        if (index > -1) {
            slotsData.data.splice(index, 1);
        }
    }    
    

    // Merge and check availability
    const is_range_available = await timeOperation(
        'Availability Check',
        () => isTimeSlotAvailable(
            slotsData.data, 
            staticSlotsData.data, 
            {from: fromTimestamp, to: toTimestamp}, 
            day
        )
    )

    const totalEnd = performance.now()
    console.log(`Total execution time: ${(totalEnd - totalStart).toFixed(2)}ms`)
    
    const depositPrice = calculateDepositPrice(fieldsData.data[0], from, to)
    const totalPrice = calculateTotalPrice(fieldsData.data[0].pricing, from, to)

    return NextResponse.json({ message: is_range_available, pricing: fieldsData.data[0].pricing, depositPrice, totalPrice})
}



function calculateDepositPrice(fieldData, from, to){
    console.log("calculating deposit price")
    const duration = timeDifference(from, to)
    console.log("duration", duration)
    const depositHourPrice = fieldData.hour_deposit_amount
    console.log("depositHourPrice", depositHourPrice)
    return duration * depositHourPrice
}
function calculateTotalPrice(pricing, from, to){
  console.log("calculating total price")
  const duration = timeDifference(from, to)
  const hourPrice = extractHourPrice(from, pricing)
  return duration * hourPrice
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