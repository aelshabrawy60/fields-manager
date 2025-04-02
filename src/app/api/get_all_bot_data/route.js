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
        // Optimize: Combine user queries into a single query and filter fields directly in DB
        const [userResult, chatResult, fieldsResult] = await Promise.all([
            // Get user data in a single query instead of multiple separate queries
            supabase.from("Users")
                .select("name, is_blocked")
                .eq("phone", payload.phone)
                .eq("group_id", payload.groupId),
                
            // Get chat history
            supabase.from("chats")
                .select("chat_history")
                .eq("phone", payload.phone)
                .eq("group_id", payload.groupId),
            
            // Filter fields in database query instead of fetching all and filtering in code
            supabase.from("Fields")
                .select("name, description, id, available_to, working_from, working_to, need_deposit")
                .eq("group_id", payload.groupId)
                .in("id", payload.fieldsIds)
        ]);

        // Process user data
        const userData = userResult.data && userResult.data.length > 0 ? userResult.data[0] : null;
        const userName = userData ? userData.name : false;
        const isPlayerBlocked = userData ? userData.is_blocked : false;
        
        // Process chat history
        let chatHistory = [];
        if (!chatResult.error && chatResult.data && chatResult.data.length > 0) {
            chatHistory = chatResult.data[0].chat_history;
        }

        // get the last 6 messages only from chatHistory
        chatHistory = chatHistory.length <= 6 ? chatHistory : chatHistory.slice(-6);

        // Determine if player is valid
        let isPlayerValid = !isPlayerBlocked;
        if (payload.isPrivate && userName === false) {
            isPlayerValid = false;
        }

        // Get fields data
        const filteredFields = fieldsResult.data || [];
        
        if (filteredFields.length === 0) {
            return NextResponse.json({message: "No matching fields found"}, {status: 404});
        }
        
        const { available_to, working_from, working_to } = filteredFields[0];

        // Calculate available dates
        const {fromDate, toDate} = calcFromAndToDays(payload.currentDate, working_to, working_from, available_to);
        const available_days = getDatesInRange(fromDate, toDate);
        
        // Structure response
        const response = {
            user: {
                name: userName,
                chat_history: chatHistory,
                isValid: isPlayerValid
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

// Optimized date calculation function
function calcFromAndToDays(currentDate, workingTo, workingFrom, available_to) {
    const current = new Date(currentDate);
    const hours = current.getHours() + current.getMinutes() / 60;
  
    // Adjust date if needed based on working hours
    if (workingTo < workingFrom && hours >= 0 && hours < workingTo) {
        current.setDate(current.getDate() - 1);
    }
    
    const fromDate = new Date(current);
    const toDate = new Date(current);
    toDate.setDate(toDate.getDate() + available_to);
    
    return { fromDate, toDate };
}

function getDatesInRange(startDate, endDate) {
    const dates = [];
    const currentDate = new Date(startDate);
    const end = new Date(endDate);
  
    while (currentDate <= end) {
        const day = String(currentDate.getDate()).padStart(2, '0');
        const month = String(currentDate.getMonth() + 1).padStart(2, '0');
        const year = currentDate.getFullYear();
        
        dates.push(`${day}-${month}-${year}`);
        currentDate.setDate(currentDate.getDate() + 1);
    }
  
    return dates;
}