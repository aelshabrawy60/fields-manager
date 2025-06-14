import { NextResponse } from 'next/server';
import axios from 'axios';
import { fetchFieldData, createHTMLTable, create_message, createTableImg } from './helpers';
import { supabase } from '@/lib/supabase';
import { da } from 'date-fns/locale';

export async function POST(request) {
  try {
    const body = await request.json();
    const { record } = body;
    
    console.log("record", record)
    
    // Telegram bot token
    const botToken = "7814850649:AAGf4nAZXcJME-jiHlC7Td917yNVW1g_UF8";
    
    // Fetch telegram usernames and parse them
    const telegramUsernames = await fetchTelegramUsernames(record.group_id);
    
    if (!telegramUsernames || telegramUsernames.length === 0) {
      return NextResponse.json({
        error: 'No telegram usernames found for this group'
      }, { status: 400 });
    }

    // Increment unseen_count in Group table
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

    if (!fieldData) {
      return NextResponse.json({message: "failed to fetch fields data"}, {status: 500});
    }

    const created_message = create_message(record, fieldData);
    console.log(created_message);
    const imageBuffer = await createTableImg(fieldData, record);

    // Send messages to all usernames in parallel
    const sendPromises = telegramUsernames.map(async (chatId) => {
      try {
        // Send text message
        const sendMessageResponse = await axios.post(
          `https://api.telegram.org/bot${botToken}/sendMessage`,
          {
            chat_id: chatId,
            text: created_message,
            parse_mode: 'HTML'
          }
        );
        
        // Uncomment if you want to send images as well
        /*
        // Create form data for sending image
        const formData = new FormData();
        formData.append('chat_id', chatId);
        
        // Create a Blob from the imageBuffer
        const blob = new Blob([imageBuffer], { type: 'image/png' });
        formData.append('photo', blob, 'field_image.png');
        
        // Send image as a second message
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

        return {
          chatId,
          success: true,
          messageId: sendMessageResponse.data.result.message_id,
          // photoMessageId: sendPhotoResponse.data.result.message_id
        };
      } catch (error) {
        console.error(`Error sending message to ${chatId}:`, error.response?.data || error.message);
        return {
          chatId,
          success: false,
          error: error.response?.data || error.message
        };
      }
    });

    // Wait for all messages to be sent
    const results = await Promise.allSettled(sendPromises);
    
    // Process results
    const successfulSends = [];
    const failedSends = [];
    
    results.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        if (result.value.success) {
          successfulSends.push(result.value);
        } else {
          failedSends.push(result.value);
        }
      } else {
        failedSends.push({
          chatId: telegramUsernames[index],
          success: false,
          error: result.reason
        });
      }
    });

    return NextResponse.json({
      success: successfulSends.length > 0,
      totalAttempts: telegramUsernames.length,
      successfulSends: successfulSends.length,
      failedSends: failedSends.length,
      results: {
        successful: successfulSends,
        failed: failedSends
      }
    });

  } catch (error) {
    console.error('Error in telegram notification:', error);
    
    return NextResponse.json(
      {
        error: 'Failed to send notifications',
        details: error.message,
        message: "An error occurred while processing telegram notifications"
      },
      { status: 500 }
    );
  }
}

async function fetchTelegramUsernames(groupId) {
  try {
    const { data, error } = await supabase
      .from("Group")
      .select("telegram_username")
      .eq("id", groupId)
      .single();

    if (error) {
      console.log('Error fetching telegram usernames:', error);
      return null;
    }

    if (!data.telegram_username) {
      return null;
    }

    // Split by comma, trim whitespace, filter out empty strings, and limit to 3
    const usernames = data.telegram_username
      .split(',')
      .map(username => username.trim())
      .filter(username => username.length > 0)
      .slice(0, 3); // Limit to maximum 3 usernames

    console.log('Parsed telegram usernames:', usernames);
    return usernames;
    
  } catch (error) {
    console.error('Error in fetchTelegramUsernames:', error);
    return null;
  }
}