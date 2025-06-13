// RETURN ALL AVAILABLE SLOTS 
// THE RETURNED FROM TO, FROM TO
// DAY, OR WEEK
import { supabase } from '@/lib/supabase'
import { convertInputsToSupabaseDate } from '../check/helpers/checkHelpers'
import { checkIfSlotInThePast, mergeStaticAndDynamicSlotsForWorkingDayCustom } from '../check/helpers/checkHelpers'
import { NextResponse } from 'next/server'
import { isFieldParent, isFieldSubField, fetchParentFieldSlots, fetchSubFieldSlots } from '../check/helpers/ParentField'
// INPUTS (DATE, DAY OR WEEK, FIELD_ID, CURRENT_DATE)

// STEPS
// GET OPEN AND CLOSE HOURS
// GET SLOTS
// GENERATE THE TABLE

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

    try {
        // Single call to get field data with working hours
        const { data: fieldData, error: fieldError } = await supabase
            .from('Fields')
            .select('id, parent_id, working_from, working_to')
            .eq('id', fieldId)
            .single()

        if (fieldError || !fieldData) {
            return NextResponse.json({ 
                error: "Field not found",
                details: fieldError?.message || "Invalid field ID"
            }, { status: 404 })
        }

        // Calculate timestamps using the already fetched working hours
        const { fromTimestamp, toTimestamp } = convertInputsToSupabaseDate(
            date, 
            fieldData.working_from, 
            fieldData.working_to
        )
        console.log("fromTimeStamp", fromTimestamp)
        console.log("toTimeStamp", toTimestamp)

        let slotsData, staticSlotsData;

        // Check field type and fetch slots accordingly
        if (isFieldSubField(fieldData)) {
            console.log("Field is a subfield, fetching parent and subfield slots")
            const { slots, staticSlots } = await timeOperation(
                'Fetch SubField Slots',
                () => fetchSubFieldSlots(fieldData)
            )
            
            // Filter slots by time range
            slotsData = { 
                data: slots.filter(slot => 
                    new Date(slot.to) > new Date(fromTimestamp) && 
                    new Date(slot.from) < new Date(toTimestamp)
                )
            }
            staticSlotsData = { data: staticSlots }

        } else {
            // Check if field is a parent
            const { isParent, children } = await isFieldParent(fieldId)
            
            if (isParent) {
                console.log("Field is a parent field, fetching parent and children slots")
                const { slots, staticSlots } = await timeOperation(
                    'Fetch Parent Field Slots',
                    () => fetchParentFieldSlots(fieldId, children)
                )
                
                // Filter slots by time range
                slotsData = { 
                    data: slots.filter(slot => 
                        new Date(slot.to) > new Date(fromTimestamp) && 
                        new Date(slot.from) < new Date(toTimestamp)
                    )
                }
                staticSlotsData = { data: staticSlots }

            } else {
                console.log("Field is a regular field, using original logic")
                // Original logic for regular fields
                const [slotsResult, staticSlotsResult] = await timeOperation(
                    'Parallel Database Queries',
                    () => Promise.all([
                        supabase
                            .from('Slots')
                            .select('from, to, id, name, phone, status, deposit ,deposite_price, total_price, deposits(url)')
                            .eq("field_id", fieldId)
                            .gt("to", fromTimestamp)
                            .lt("from", toTimestamp),
                        supabase
                            .from("StaticSlots")
                            .select("from, to, day, name, canceld_days, id, start_date, phone")
                            .eq("field_id", fieldId),
                    ])
                )

                slotsData = slotsResult
                staticSlotsData = staticSlotsResult
            }
        }

        // Check for any database errors
        if (slotsData.error || staticSlotsData.error) {
            console.log(slotsData.error)
            console.log(staticSlotsData.error)
            return NextResponse.json({ 
                error: "Database error occurred",
                details: slotsData.error || staticSlotsData.error
            }, { status: 500 })
        }

        const slots = await getSlots(date, slotsData.data, staticSlotsData.data, fieldData)

        console.log("returned slots, ", slots)
        return NextResponse.json({ message: slots }, { status: 200 })

    } catch (error) {
        console.error("API Error:", error)
        return NextResponse.json({ 
            error: "Internal server error",
            details: error.message
        }, { status: 500 })
    }
}

async function getSlots(day, slots, staticSlots, fieldData) {
    // Use the already fetched working hours from fieldData
    const working_from = fieldData.working_from
    const working_to = fieldData.working_to

    let slots_ = mergeStaticAndDynamicSlotsForWorkingDayCustom(day, slots, staticSlots, working_from, working_to)
    console.log("slots_", slots_)
    slots_ = filterStaticSlotsThatStartsBeforeWorkingFrom(slots_, working_from, day)

    return slots_
}

// Removed redundant functions - we now use the field data directly
// async function fetchWorkingHours() - REMOVED
// async function fetchWorkingHours_() - REMOVED

function filterStaticSlotsThatStartsBeforeWorkingFrom(slots, working_from, start_date) {
    // Filter out slots that are before working hours
    start_date = flipDateFormat(start_date)
    console.log("filtering, ", slots, working_from, start_date)
    return slots.filter(slot => !isSlotBeforeWorkingHours(slot, working_from, start_date));
}

function isSlotBeforeWorkingHours(slot, working_from, start_date) {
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