import { NextResponse } from 'next/server';
import axios from 'axios';
import { fetchFieldData, createHTMLTable, create_message, createTableImg } from './helpers';
import { supabase } from '@/lib/supabase';
import { da } from 'date-fns/locale';

export async function POST(request) {
  try {
    const body = await request.json();
    const { username, record } = body;
    
    console.log("record", record)
    
    // Telegram bot token
    const botToken = "7814850649:AAGf4nAZXcJME-jiHlC7Td917yNVW1g_UF8";
    
    // Use username as chat ID
    const chatId = await fetchChatId(record.group_id);

    // Increment unseen_count in Group table
    // First fetch the current value
    const { data: groupData, error: fetchError } = await supabase
      .from("Group")
      .select("unseen_count")
      .eq("id", record.group_id)
      .single();
    
    if (fetchError) {
      console.error('Error fetching group data:', fetchError);
    } else {
      // Calculate the new count (if current count is null, start with 1)
      const currentCount = groupData.unseen_count || 0;
      const newCount = currentCount + 1;
      
      // Update the unseen_count
      const { error: updateError } = await supabase
        .from("Group")
        .update({ unseen_count: newCount })
        .eq("id", record.group_id);
      
      if (updateError) {
        console.error('Error updating unseen_count:', updateError);
      }
    }

    const fieldData = await fetchFieldData(record.field_id);

    if(!fieldData){
      return NextResponse.json({message: "failed to fetch fields data"}, {status: 500});
    }

    const created_message = create_message(record, fieldData);
    console.log(created_message)
    const imageBuffer = await createTableImg(fieldData, record);

    // Send text message
    const sendMessageResponse = await axios.post(
      `https://api.telegram.org/bot${botToken}/sendMessage`,
      {
        chat_id: chatId,
        text: created_message,
        parse_mode: 'HTML'  // Optional: allows some HTML formatting
      }
    );
    
    // Create form data for sending image
    const formData = new FormData();
    formData.append('chat_id', chatId);
    
    // Create a Blob from the imageBuffer
    const blob = new Blob([imageBuffer], { type: 'image/png' });
    formData.append('photo', blob, 'field_image.png');
    
    /* Send image as a second message
    const sendPhotoResponse = await axios.post(
      `https://api.telegram.org/bot${botToken}/sendPhoto`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      }
    );
    */

    return NextResponse.json({
      success: true,
      messageId: sendMessageResponse.data.result.message_id,
      //photoMessageId: sendPhotoResponse.data.result.message_id
    });
  } catch (error) {
    console.error('Error sending Telegram message:', error.response?.data || error.message);
    
    // More detailed error response
    return NextResponse.json(
      {
        error: 'Failed to send message',
        details: error.response?.data || error.message,
        message: "The user may not have started a conversation with your bot yet. Users must interact with your bot first before it can message them."
      },
      { status: 500 }
    );
  }
}

async function fetchChatId(groupId) {
  const {data, error} = await supabase.from("Group").select("telegram_username").eq("id", groupId)

  if(error){
    console.log(error)
    return null
  }
  if(data[0].telegram_username){
    return data[0].telegram_username
  }
  return null
}