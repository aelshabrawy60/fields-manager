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

    console.log("fromTimeStamp",fromTimestamp)
    console.log("toTimeStamp", toTimestamp)
    // Fetch all required data in parallel
    const [slotsData, staticSlotsData] = await timeOperation(
        'Parallel Database Queries',
        () => Promise.all([
            supabase.from('Slots').select('from, to, id, name, phone, status, deposit').eq("field_id", fieldId).gt("to", fromTimestamp).lt("from", toTimestamp),
            supabase.from("StaticSlots").select("from, to, day, name, canceld_days, id, start_date, phone").eq("field_id", fieldId),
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

    console.log("returned slots, ", slots)
    return NextResponse.json({ message: slots}, {status: 200})
    
}

async function getSlots(day, slots, staticSlots, fieldId) {
    let {working_from, working_to} = await fetchWorkingHours_(fieldId)

    let slots_ = mergeStaticAndDynamicSlotsForWorkingDayCustom(day, slots, staticSlots, working_from, working_to)
    console.log("slots_", slots_)
    slots_ = filterStaticSlotsThatStartsBeforeWorkingFrom(slots_, working_from, day)

    return slots_
}

async function fetchWorkingHours(fieldId, date){
    const {data, error} = await supabase.from('Fields').select("working_from, working_to").eq('id', fieldId)
    const from = data[0].working_from
    const to = data[0].working_to

    const {fromTimestamp, toTimestamp} = convertInputsToSupabaseDate(date, from,to)
    return {fromTimestamp, toTimestamp}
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


function filterStaticSlotsThatStartsBeforeWorkingFrom(slots, working_from, start_date) {
    // Filter out slots that are before working hours
    start_date = flipDateFormat(start_date)
    console.log("filtering, ", slots, working_from, start_date)
    return slots.filter(slot => !isSlotBeforeWorkingHours(slot, working_from, start_date));
}

function isSlotBeforeWorkingHours(slot, working_from, start_date){
    working_from = timeToDecimal(working_from)
    // if the to is less than working from and day is the same remove the slot
    const slotDate = new Date(slot.to)
    const startDate = new Date(start_date);
    startDate.setHours(Math.floor(working_from), getMinutesFromDecimal(working_from), 0, 0);
    console.log("slotDate", slotDate)
    console.log("startDate", startDate)
    return slotDate <= startDate
}

function timeToDecimal(timeString) {
    const [hours, minutes] = timeString.split(':');
    return parseInt(hours, 10) + parseInt(minutes, 10) / 60;
}

function getMinutesFromDecimal(decimal) {
    let fractionalPart = decimal - Math.floor(decimal); // Get the decimal part
    let minutes = Math.round(fractionalPart * 60); // Convert to minutes
    return minutes;
}
function flipDateFormat(dateString) {
    const [day, month, year] = dateString.split("-");
    return `${year}-${month}-${day}`;
}
