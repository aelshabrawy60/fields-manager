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
    const requiredParams = ['botId']
    const missingParams = requiredParams.filter(param => !body[param])
    
    if (missingParams.length > 0) {
        return NextResponse.json({ 
            error: "Missing required parameters",
            details: `Missing: ${missingParams.join(', ')}`
        }, { status: 400 })
    }

    const { botId } = body

    const welcome_message = await getWelcomeMessage(botId)

    return NextResponse.json({ message: welcome_message}, {status: 200})

}

async function getWelcomeMessage(botId) {
    const {data, error} = await supabase.from("Bots").select("welcome_message").eq("id", botId)

    if(error){
        console.log(error)
    }
    console.log(data)
    return data[0].welcome_message
}