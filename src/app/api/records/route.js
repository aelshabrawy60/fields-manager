import { NextResponse } from "next/server";
import { supabase } from '@/lib/supabase'


export async function POST(request){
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
    const requiredParams = ['groupId']
    const missingParams = requiredParams.filter(param => !body[param])
    
    if (missingParams.length > 0) {
        return NextResponse.json({ 
            error: "Missing required parameters",
            details: `Missing: ${missingParams.join(', ')}`
        }, { status: 400 })
    }

    const {groupId} = body

    const records = await getRecords(groupId)


    return NextResponse.json({records}, {status: 200})


}

async function getRecords(groupId) {
    const {data, error} = await supabase.from("ActivityLog").select("*").eq("group_id", groupId)

    if(error){
        console.log(error)
    }

    console.log(data)
    return data
}