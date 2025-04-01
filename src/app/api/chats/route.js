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
        const requiredParams = ['groupId']
        const missingParams = requiredParams.filter(param => !body[param])
    
        if (missingParams.length > 0) {
            return NextResponse.json({ 
                error: "Missing required parameters",
                details: `Missing: ${missingParams.join(', ')}`
            }, { status: 400 })
          
        }
    
        const payload = body

        
        let chatsHistory = await getChats(payload.groupId)


        if(chatsHistory){
            return NextResponse.json(chatsHistory)
        }
        return NextResponse.json({messages: "error happend"}, {status: 400})
}


async function getChats(groupId) {
    const {data, error} = await supabase.from("chats").select("*").eq("group_id", groupId)

    if(error){
        return null
    }
    if(data.length > 0){
        return data
    }
    return []
}