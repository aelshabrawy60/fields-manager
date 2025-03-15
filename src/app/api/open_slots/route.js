// RETURN ALL AVAILAVLE SLOTS 
// THE RETURNED FROM TO , FROM TO
// DAY , OR WEEK
import { supabase } from '@/lib/supabase'
import {convertInputsToSupabaseDate} from '../check/helpers/checkHelpers'
import {checkIfSlotInThePast, mergeStaticAndDynamicSlotsForWorkingDayCustom} from '../check/helpers/checkHelpers'
import { NextResponse } from 'next/server'

// INPUTS (DATE, DAY OR WEEK, FIELD_ID, CURRENT_DATE)

//STEPS
// GET OPEN AND CLOSE HOURS
// GET SLOTS
// GENERATE THE TABEL

// needs to fix static slots if it in the next day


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
    const requiredParams = ['fieldId', 'currentDate', 'date']
    const missingParams = requiredParams.filter(param => !body[param])
    
    if (missingParams.length > 0) {
        return NextResponse.json({ 
            error: "Missing required parameters",
            details: `Missing: ${missingParams.join(', ')}`
        }, { status: 400 })
    }

    const { fieldId, currentDate, date, type } = body

    // fetch working hours

    let {fromTimestamp, toTimestamp} = await fetchWorkingHours(fieldId, date)


    // get the today slots without be in past

    function floorHourTimestamp(timestamp) {
        // Extract hour from timestamp and set minutes/seconds to 00
        const date = new Date(timestamp);
        date.setMinutes(0);
        date.setSeconds(0);
        return date;
    }
    
    // Your existing logic with added hour flooring
    if(date == convertDateFormat(currentDate)) {
        if(convertTimeToMinutes(fromTimestamp) < convertTimeToMinutes(currentDate)) {
            // Set to current time with minutes at :00 (floored hour)
            fromTimestamp = floorHourTimestamp(currentDate).toISOString().slice(0, -8) + ":00";
        }
    }

    console.log(fromTimestamp)

    console.log("from", fromTimestamp)
    console.log("to", toTimestamp)

    if(date != convertDateFormat(currentDate)){
        if(checkIfSlotInThePast(currentDate, fromTimestamp)){
            return NextResponse.json({message: "لا يمكنك حجز معاد من الماضي"}, {status: 400})
        }
    }
    

    // Fetch all required data in parallel
    const [slotsData, staticSlotsData] = await timeOperation(
        'Parallel Database Queries',
        () => Promise.all([
            supabase.from('Slots').select('from, to, id').eq("field_id", fieldId).gte("from", fromTimestamp).lte("to", toTimestamp),
            supabase.from("StaticSlots").select("from, to, day, canceld_days, id, start_date").eq("field_id", fieldId),
        ])
    )


    // Check for any database errors
    if (slotsData.error || staticSlotsData.error) {
        const totalEnd = performance.now()
        console.log(slotsData.error)
        console.log(staticSlotsData.error)
        return NextResponse.json({ 
            error: "Database error occurred",
            details: slotsData.error || staticSlotsData.error
        }, { status: 500 })
    }
    
   


    const slots = await getSlots(date, slotsData.data, staticSlotsData.data, fieldId)

    const avslots = findAvailableSlots(slots, fromTimestamp, toTimestamp)

    return NextResponse.json({ message: avslots}, {status: 200})
    
}

async function getSlots(day, slots, staticSlots, fieldId) {
    let {working_from, working_to} = await fetchWorkingHours_(fieldId)

    const slots_ = mergeStaticAndDynamicSlotsForWorkingDayCustom(day, slots, staticSlots, working_from, working_to)
    console.log(slots_)
    return slots_
}

async function fetchWorkingHours(fieldId, date){
    const {data, error} = await supabase.from('Fields').select("working_from, working_to").eq('id', fieldId)

    if(error){
       console.log(error)
       return null 
    }
    const from = data[0].working_from
    const to = data[0].working_to

    const {fromTimestamp, toTimestamp} = convertInputsToSupabaseDate(date, from,to)
    return {fromTimestamp, toTimestamp}
}

function findAvailableSlots(bookedSlots, workingFrom, workingTo) {
    if (!Array.isArray(bookedSlots) || !workingFrom || !workingTo) {
        throw new Error('Invalid input parameters');
    }

    // Sort booked slots by start time
    const sortedSlots = [...bookedSlots].sort((a, b) => {
        if (!a.from || !b.from) return 0;
        return new Date(a.from) - new Date(b.from);
    });

    const availableSlots = [];
    let currentDateTime = new Date(workingFrom);
    const endDateTime = new Date(workingTo);

    // Handle the case where there are no bookings
    if (sortedSlots.length === 0) {
        return [{
            from: workingFrom,
            to: workingTo
        }];
    }

    // Find gaps between bookings
    for (let i = 0; i < sortedSlots.length; i++) {
        const currentBooking = sortedSlots[i];
        const nextBooking = sortedSlots[i + 1];

        // Skip invalid bookings
        if (!currentBooking.from || !currentBooking.to) continue;

        const bookingEnd = new Date(currentBooking.to);

        if (i === 0 && new Date(currentBooking.from) > currentDateTime) {
            // Gap before first booking
            availableSlots.push({
                from: workingFrom,
                to: currentBooking.from
            });
        }

        if (nextBooking) {
            // Gap between bookings
            if (bookingEnd < new Date(nextBooking.from)) {
                availableSlots.push({
                    from: currentBooking.to,
                    to: nextBooking.from
                });
            }
        } else {
            // Gap after last booking
            if (bookingEnd < endDateTime) {
                availableSlots.push({
                    from: currentBooking.to,
                    to: workingTo
                });
            }
        }
    }

    return availableSlots;
}


function convertDateFormat(dateString) {
    // Split the input string to separate date and time parts
    const datePart = dateString.split(' ')[0];
    
    // Split the date by hyphen
    const [year, month, day] = datePart.split('-');
    
    // Return the new format
    return `${day}-${month}-${year}`;
}


function convertTimeToMinutes(dateString) {
    // Extract the time part from the input string
    const timePart = dateString.split(' ')[1];
    
    // If no time part exists, return 0 or null
    if (!timePart) {
      return 0; // or return null;
    }
    
    // Split hours and minutes
    const [hours, minutes] = timePart.split(':');
    
    // Convert to integers and calculate total minutes
    const totalMinutes = (parseInt(hours) * 60) + parseInt(minutes);
    
    return totalMinutes;
  }


  async function fetchWorkingHours_(fieldId) {
    const {data, error} = await supabase.from('Fields').select("working_from, working_to").eq('id', fieldId)

    if(error){
        console.log(error)
    }
    const working_from = data[0].working_from
    const working_to = data[0].working_to

    console.log(working_from, working_to)
    return {working_from, working_to}
}