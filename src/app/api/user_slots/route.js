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
    const requiredParams = ['phone', 'groupId', 'currentDate']
    const missingParams = requiredParams.filter(param => !body[param])

    if (missingParams.length > 0) {
        return NextResponse.json({ 
            error: "Missing required parameters",
            details: `Missing: ${missingParams.join(', ')}`
        }, { status: 400 })
      
    }
    const payload = body

    const {data, error} = await supabase
        .from('Slots')
        .select('id, from, field_id')
        .eq('phone', payload.phone)
        .eq('group_id', payload.groupId)
        .gt('from', payload.currentDate) // Filter slots with 'from' greater than current date

    return NextResponse.json(data)
}