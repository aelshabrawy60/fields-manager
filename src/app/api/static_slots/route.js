import {supabase} from '../../../lib/supabase'
import { NextResponse } from 'next/server'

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
    const requiredParams = ['fieldId', 'groupId']
    const missingParams = requiredParams.filter(param => !body[param])

    if (missingParams.length > 0) {
        return NextResponse.json({ 
            error: "Missing required parameters",
            details: `Missing: ${missingParams.join(', ')}`
        }, { status: 400 })
      
    }
    const payload = body

    const {data, error} = await supabase
        .from('StaticSlots')
        .select('*')
        .eq('field_id', payload.fieldId)
        .eq('group_id', payload.groupId)

    if(error){
        return NextResponse.json({message: error}, {status: 400})
    }

    console.log(data)
    return NextResponse.json({message: data} , {status: 200})
}