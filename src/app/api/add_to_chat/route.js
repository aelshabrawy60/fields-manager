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
        const requiredParams = ['phone', 'messages', 'groupId']
        const missingParams = requiredParams.filter(param => !body[param])
    
        if (missingParams.length > 0) {
            return NextResponse.json({ 
                error: "Missing required parameters",
                details: `Missing: ${missingParams.join(', ')}`
            }, { status: 400 })
          
        }
    
        const payload = body

        
        if(! await checkIfChatExist(payload.phone, payload.groupId)){
            createChat(body.phone, body.messages, payload.groupId)
            return NextResponse.json({messages: "chat has stored"}, {status: 200})
        }

        if(await addMessagesToChat(body.phone, body.messages, payload.groupId)){
            return NextResponse.json({messages: "chat has stored"}, {status: 200})
        }
        
        return NextResponse.json({messages: "error happend"}, {status: 400})
}


async function checkIfChatExist(phone, groupId){
    const {data, error} = await supabase.from("chats").select("phone").eq("phone", phone).eq("group_id", groupId)

    if(data.length >= 1){
        return true
    }else{
        return false
    }
}

async function createChat(phone, messages, groupId) {
    const chat_history = messages
    const {data, error} = await supabase.from("chats").insert([{phone: phone, group_id: groupId,chat_history: chat_history}])

    if(error){
        console.log(error)
        return false
    }
    console.log(data)
    return true
}

async function addMessagesToChat(phone, messages, groupId){
    const {data, error} = await supabase.from("chats").select("chat_history").eq("phone", phone).eq("group_id", groupId)

    let chat_history = data[0].chat_history

    if(chat_history.length > 6){
        chat_history.splice(0, messages.length)
        chat_history = [...chat_history, ...messages]
    }else{
        chat_history = [...chat_history, ...messages]
    }
    console.log(chat_history)

    if(await add(phone, chat_history, groupId)){
        add_message_count(groupId)
        return true
    }

    return false
    
} 

async function add(phone, chat_history, groupId) {
    const {data, error} = await supabase.from("chats").update({chat_history , chat_history}).eq("phone", phone).eq("group_id", groupId)
    
    if(error){
        return false
    }

    return true
}

function add_message_count(groupId) {
    // Fire and forget - no await
    supabase.rpc('increment_messages_count_int', {
      row_id: parseInt(groupId, 10)
    })
    .then(({ data }) => {
      // Optional success handling
      console.log('Increment successful', data)
    })
    .catch(error => {
      // Optional error handling
      console.error('Increment failed', error)
    })
    
    // Code continues immediately without waiting
    console.log('Continuing execution...')
}