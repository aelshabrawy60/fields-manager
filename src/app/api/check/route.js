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

    // Check if it's a parent field
    const isParent = fieldsData.data[0]?.fieldData?.type === "parent";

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
    
    // Ignore the slots if we are editing it
    if(ignores){
        const index = slotsData.data.findIndex(item => item.id == ignores);
        if (index > -1) {
            slotsData.data.splice(index, 1);
        }
    }    
    
    // Handle parent fields differently
    if (isParent && fieldsData.data[0]?.fieldData?.childs && fieldsData.data[0].fieldData.childs.length === 2) {
        // Get child field IDs
        const childFields = fieldsData.data[0].fieldData.childs;
        
        // Check availability for each child field
        const childChecks = await Promise.all(
            childFields.map(async (childFieldId) => {
                // Fetch data for child field
                const [childSlotsData, childStaticSlotsData] = await timeOperation(
                    `Child Field ${childFieldId} Queries`,
                    () => Promise.all([
                        supabase.from('Slots').select('from, to, id').eq("field_id", childFieldId),
                        supabase.from("StaticSlots").select("from, to, day, canceld_days, start_date").eq("field_id", childFieldId)
                    ])
                );
                
                // Check for database errors
                if (childSlotsData.error || childStaticSlotsData.error) {
                    return { error: true, details: childSlotsData.error || childStaticSlotsData.error };
                }
                
                // Ignore slots if we're editing
                if(ignores){
                    const index = childSlotsData.data.findIndex(item => item.id == ignores);
                    if (index > -1) {
                        childSlotsData.data.splice(index, 1);
                    }
                }
                
                // Check if slot is available on this child field
                const isChildFieldAvailable = await timeOperation(
                    `Child Field ${childFieldId} Availability Check`,
                    () => isTimeSlotAvailable(
                        childSlotsData.data, 
                        childStaticSlotsData.data, 
                        {from: fromTimestamp, to: toTimestamp}, 
                        day
                    )
                );
                
                return { available: isChildFieldAvailable };
            })
        );
        
        // Check if any child check had an error
        const errorCheck = childChecks.find(check => check.error);
        if (errorCheck) {
            const totalEnd = performance.now();
            console.log(`Total execution time: ${(totalEnd - totalStart).toFixed(2)}ms`);
            return NextResponse.json({ 
                error: "Database error occurred",
                details: errorCheck.details
            }, { status: 500 });
        }
        
        // All fields need to be available
        const allFieldsAvailable = childChecks.every(check => check.available);
        
        const totalEnd = performance.now();
        console.log(`Total execution time: ${(totalEnd - totalStart).toFixed(2)}ms`);
        
        return NextResponse.json({ message: allFieldsAvailable });
    } else {
        // Original code for non-parent fields
        const is_range_available = await timeOperation(
            'Availability Check',
            () => isTimeSlotAvailable(
                slotsData.data, 
                staticSlotsData.data, 
                {from: fromTimestamp, to: toTimestamp}, 
                day
            )
        );

        const totalEnd = performance.now();
        console.log(`Total execution time: ${(totalEnd - totalStart).toFixed(2)}ms`);
        
        return NextResponse.json({ message: is_range_available });
    }
}