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

    const { phone, messages, groupId } = body;
    
    try {
        // Get existing chat if it exists (single query)
        const { data: existingChat, error: fetchError } = await supabase
            .from("chats")
            .select("chat_history")
            .eq("phone", phone)
            .eq("group_id", groupId)
            .maybeSingle();
            
        if (fetchError) throw fetchError;
        
        if (!existingChat) {
            // Chat doesn't exist, insert new chat
            const { error: insertError } = await supabase
                .from("chats")
                .insert([{
                    phone, 
                    group_id: groupId, 
                    chat_history: messages
                }]);
                
            if (insertError) throw insertError;
        } else {
            // Chat exists, update with new messages
            let chat_history = existingChat.chat_history;
            
            // Apply the same chat history management logic as original
            if (chat_history.length > 100) {
                chat_history.splice(0, messages.length);
                chat_history = [...chat_history, ...messages];
            } else {
                chat_history = [...chat_history, ...messages];
            }
            
            // Update the chat
            const { error: updateError } = await supabase
                .from("chats")
                .update({ chat_history })
                .eq("phone", phone)
                .eq("group_id", groupId);
                
            if (updateError) throw updateError;
            
            // Increment message count (fire and forget)
            supabase.rpc('increment_messages_count_int', {
                row_id: parseInt(groupId, 10)
            });
        }
        
        return NextResponse.json({ message: "Chat has been stored" }, { status: 200 });
    } catch (error) {
        console.error("Database operation failed:", error);
        return NextResponse.json({ message: "Error occurred", details: error.message }, { status: 500 });
    }
}