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
    const requiredParams = ['phone', 'groupId', 'fieldsIds']
    const missingParams = requiredParams.filter(param => !body[param])
    
    if (missingParams.length > 0) {
        return NextResponse.json({ 
            error: "Missing required parameters",
            details: `Missing: ${missingParams.join(', ')}`
        }, { status: 400 })
    }
    
    const payload = body

    try {
        // Fetch all data in parallel
        const [isPlayerBlocked ,userName, chatHistory, allFields] = await Promise.all([
            getIsPlayerBlocked(payload.phone, payload.groupId),
            getUserName(payload.phone, payload.groupId),
            getChat(payload.phone, payload.groupId),
            getFields(payload.groupId)
        ]);

        // If there was an error fetching the chat history
        if (chatHistory === null) {
            return NextResponse.json({message: "Error retrieving chat history"}, {status: 400});
        }

        let IsPLayerValid =  true

        
        if(isPlayerBlocked){
            IsPLayerValid = false
        }
        console.log("is private", payload.isPrivate)
        if(payload.isPrivate && userName == false){
            IsPLayerValid = false
        }
        // Filter fields by fieldsIds
        const filteredFields = allFields ? allFields.filter(field => 
            payload.fieldsIds.includes(field.id)
        ) : [];

        console.log("userNamee", userName)
        // Structure response according to requested format
        const response = {
            user: {
                name: userName === false ? false : userName,
                chat_history: chatHistory,
                isValid: IsPLayerValid
            },
            fields: filteredFields
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error("Error fetching data:", error);
        return NextResponse.json({message: "Error happened"}, {status: 500});
    }
}

async function getFields(groupId) {
    const {data, error} = await supabase.from("Fields").select("name, description , id").eq("group_id", groupId)

    if(error){
        console.log(error)
    }

    console.log(data)
    return data
}

async function getUserName(phone, groupId) {
    console.log(phone)
    const {data, error} = await supabase.from("Users").select("name").eq("phone", phone).eq("group_id", groupId)

    if(error){
        console.log(error)
    }

    if(data.length < 1){
        return false
    }
    console.log(data)
    return data[0].name
}

async function getIsPlayerBlocked(phone, groupId) {
    const {data, error} = await supabase.from("Users").select("is_blocked").eq("phone", phone).eq("group_id", groupId)

    if(error){
        console.log(error)
    }

    if(data.length < 1){
        return false
    }
    const isBlocked = data[0].is_blocked
    return isBlocked
}

async function getChat(phone, groupId) {
    const {data, error} = await supabase.from("chats").select("chat_history").eq("phone", phone).eq("group_id", groupId)

    if(error){
        return null
    }
    if(data.length > 0){
        return data[0].chat_history
    }
    return []
}