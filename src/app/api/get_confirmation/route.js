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
        const requiredParams = ['phone', 'groupId']
        const missingParams = requiredParams.filter(param => !body[param])
    
        if (missingParams.length > 0) {
            return NextResponse.json({ 
                error: "Missing required parameters",
                details: `Missing: ${missingParams.join(', ')}`
            }, { status: 400 })
          
        }
    
        const payload = body

        
        const result = await getChat(payload.phone, payload.groupId)

        if(result){
            return NextResponse.json(result)
        }
        return NextResponse.json({messages: "error happend"}, {status: 400})
}


async function getChat(phone, groupId) {
    const {data, error} = await supabase.from("chats").select("open_confirmation").eq("phone", phone).eq("group_id", groupId)

    if(error){
        return null
    }
    if(data.length > 0){
        return data[0].open_confirmation
    }
    return []
}