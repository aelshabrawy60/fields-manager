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
    const requiredParams = ['slotId']
    const missingParams = requiredParams.filter(param => !body[param])

    if (missingParams.length > 0) {
        return NextResponse.json({ 
            error: "Missing required parameters",
            details: `Missing: ${missingParams.join(', ')}`
        }, { status: 400 })
      
    }

    const payload = body



    if(payload.slotId){        
        const response = await deleteSlot(payload.slotId)
        if(response){
            return NextResponse.json({message : "تم الغاء الحجز"}, {status: 200})
        }
    }else{
        return NextResponse.json({message: data}, {status: 407})
    }
    
    return NextResponse.json({message: "ss"})
    
}

async function deleteSlot(id) {
    const {error} = await supabase.from('Slots').delete().eq("id", id)
    if(error){
        console.log(error)
        return false
    }
    return true
}