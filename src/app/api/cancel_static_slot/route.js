import { error } from 'console'
import {supabase} from '../../../lib/supabase'
import { NextResponse } from 'next/server'
import {checkIfSlotInThePast, isSlotCanStillBeChanged} from '../check/helpers/checkHelpers.js'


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
    const requiredParams = ['slotId', 'day']
    const missingParams = requiredParams.filter(param => !body[param])

    if (missingParams.length > 0) {
        console.log(body['slotId'])
        return NextResponse.json({ 
            error: "Missing required parameters",
            details: `Missing: ${missingParams.join(', ')}`
        }, { status: 400 })
      
    }

    const payload = body



    if(payload.slotId){        
        const response = await addDayToCanceldDays(payload.slotId, payload.day)
        if(response){
            return NextResponse.json({message : "تم الغاء الحجز"}, {status: 200})
        }
    }else{
        return NextResponse.json({message: data}, {status: 407})
    }
    
    return NextResponse.json({message: "ss"})
    
}

async function addDayToCanceldDays(id, day) {
    // First, get the current value of the canceld_days column
    const { data: currentData, error: fetchError } = await supabase
        .from('StaticSlots')
        .select('canceld_days')
        .eq('id', id)
        .single();
    
    if (fetchError) {
        console.log('Error fetching current data:', fetchError);
        return false;
    }
    
    // Prepare the new array - either append to existing array or create new one
    let newCanceledDays;
    if (currentData.canceld_days && Array.isArray(currentData.canceld_days)) {
        // If it's already an array, add the new day
        newCanceledDays = [...currentData.canceld_days, day];
    } else {
        // If it's not an array yet, create a new array with the day
        newCanceledDays = [day];
    }
    
    // Now update with the new array
    const { data: updateData, error: updateError } = await supabase
        .from('StaticSlots')
        .update({ canceld_days: newCanceledDays })
        .eq('id', id)
        .select();
    
    if (updateError) {
        console.log('Error updating data:', updateError);
        return false;
    }
    
    console.log('Updated data:', updateData);
    return true;
}