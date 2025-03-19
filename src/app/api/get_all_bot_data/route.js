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
    const requiredParams = ['phone', 'groupId', 'fieldsIds', 'currentDate']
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

        console.log("filterd_fields", filteredFields)
        const available_to = filteredFields[0].available_to
        const working_from = filteredFields[0].working_from
        const working_to = filteredFields[0].working_to

        console.log("available_to",available_to)
        console.log("working_from", working_from)
        console.log("working_to", working_to)
        const {fromDate, toDate} = calcFromAndToDays(payload.currentDate, working_to, working_from , available_to)
        const available_days = getDatesInRange(fromDate, toDate)
        console.log("userNamee", userName)
        // Structure response according to requested format
        const response = {
            user: {
                name: userName === false ? false : userName,
                chat_history: chatHistory,
                isValid: IsPLayerValid
            },
            fields: filteredFields,
            available_days: available_days
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error("Error fetching data:", error);
        return NextResponse.json({message: "Error happened"}, {status: 500});
    }
}

async function getFields(groupId) {
    const {data, error} = await supabase.from("Fields").select("name, description , id, available_to, working_from, working_to").eq("group_id", groupId)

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




function calcFromAndToDays(currentDate, workingTo, workingFrom, available_to) {
    let current = new Date(currentDate);
  
    console.log('current date', currentDate);
    const hours = getHourWithDecimal(current); // Pass the Date object, not the string
  
    if (workingTo < workingFrom) {
      if (hours >= 0 && hours < workingTo) {
        current.setDate(current.getDate() - 1); // Set date directly
      }
    }
    
    let fromDate = current;
    let toDate = new Date(current); // Create a new Date object
    toDate.setDate(toDate.getDate() + available_to); // Set date directly
    
    return { fromDate, toDate };
}
  
function getHourWithDecimal(date) {
    const hours = date.getHours(); // Add parentheses
    const minutes = date.getMinutes(); // Add parentheses
    return hours + minutes / 60;
}

function getDatesInRange(startDate, endDate) {
    let dates = [];
    let currentDate = new Date(startDate); // Clone the start date
  
    while (currentDate <= endDate) {
        // Format the date as "DD-MM-YYYY"
        const day = String(currentDate.getDate()).padStart(2, '0');
        const month = String(currentDate.getMonth() + 1).padStart(2, '0');
        const year = currentDate.getFullYear();
        const dateString = `${day}-${month}-${year}`;
        
        dates.push(dateString);
        currentDate.setDate(currentDate.getDate() + 1); // Move to the next day
    }
  
    return dates;
}