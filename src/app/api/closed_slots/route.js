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


    console.log(fromTimestamp)

    console.log("from", fromTimestamp)
    console.log("to", toTimestamp)


    // Fetch all required data in parallel
    const [slotsData, staticSlotsData] = await timeOperation(
        'Parallel Database Queries',
        () => Promise.all([
            supabase.from('Slots').select('from, to, id, name').eq("field_id", fieldId).gte("from", fromTimestamp).lte("to", toTimestamp),
            supabase.from("StaticSlots").select("from, to, day, name, canceld_days, id, start_date").eq("field_id", fieldId),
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

    const slots = getSlots(date, slotsData.data, staticSlotsData.data)

    return NextResponse.json({ message: slots}, {status: 200})
    
}

function getSlots(day, slots, staticSlots) {
    const slots_ = mergeStaticAndDynamicSlotsForWorkingDayCustom(day, slots, staticSlots, "12:00", "04:00")
    console.log(slots_)
    return slots_
}

async function fetchWorkingHours(fieldId, date){
    const {data, error} = await supabase.from('Fields').select("working_from, working_to").eq('id', fieldId)
    const from = data[0].working_from
    const to = data[0].working_to

    const {fromTimestamp, toTimestamp} = convertInputsToSupabaseDate(date, from,to)
    return {fromTimestamp, toTimestamp}
}