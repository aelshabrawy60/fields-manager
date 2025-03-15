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
    const requiredParams = []
    const missingParams = requiredParams.filter(param => !body[param])
    
    if (missingParams.length > 0) {
        return NextResponse.json({ 
            error: "Missing required parameters",
            details: `Missing: ${missingParams.join(', ')}`
        }, { status: 400 })
    }


    const bots = await getBots()


    return NextResponse.json({bots}, {status: 200})


}

async function getBots() {
    const {data, error} = await supabase.from("Bots").select("group_id, phone_id, id, phone_number, token, fields, welcome_message, private").eq("type", "whatsapp").eq("active", true)

    if(error){
        console.log(error)
    }

    console.log(data)
    return data
}