// src/app/api/send_telegram_message/route.js
import { NextResponse } from 'next/server';
import axios from 'axios';

export async function POST(request) {
  try {
    const body = await request.json();
    const { username, message } = body;
    
    console.log("user name",username)
    // Validate inputs
    if (!username || !message) {
      return NextResponse.json(
        { error: 'Username and message are required' },
        { status: 400 }
      );
    }

    let created_message = ""

    if(message.action == "add"){
        created_message = `
        🆕 حجز جديد
        👤 ${message.name}

        🗓️ يوم ${formatDateTime(message.from).dayName} ${formatDateTime(message.from).dayDate} 

        ⏰ ${formatDateTime(message.from).time} ${formatDateTime(message.from).period} ⬅️ ${formatDateTime(message.to).time} ${formatDateTime(message.to).period}  
        `;
    }else if(message.action == "edit"){
        created_message = `
        ✏️ تعديل حجز
        👤 ${message.name}
        
        🗓️ يوم ${formatDateTime(message.from).dayName} ${formatDateTime(message.from).dayDate}
        
        ⏰ ${formatDateTime(message.from).time} ${formatDateTime(message.from).period} ⬅️ ${formatDateTime(message.to).time} ${formatDateTime(message.to).period}  
        `;
    }else if (message.action == "cancel"){
        created_message = `
        ❌ إلغاء حجز
        👤 ${message.name}

        🗓️ يوم ${formatDateTime(message.from).dayName} ${formatDateTime(message.from).dayDate}

        ⏰ ${formatDateTime(message.from).time} ${formatDateTime(message.from).period} ⬅️ ${formatDateTime(message.to).time} ${formatDateTime(message.to).period}  
        `;
    }

    // Telegram bot token
    const botToken = "7814850649:AAGf4nAZXcJME-jiHlC7Td917yNVW1g_UF8";
    
    // Instead of using getChat (which often fails), try sending directly to the username
    const chatId = username
    
    // Prepare message text - stringify the message object if it's not a string
    const messageText = typeof message === 'string' 
      ? message 
      : JSON.stringify(message, null, 2);

    // Send message using the username directly
    const sendMessageResponse = await axios.post(
      `https://api.telegram.org/bot${botToken}/sendMessage`,
      {
        chat_id: chatId,
        text: created_message,
        parse_mode: 'HTML'  // Optional: allows some HTML formatting
      }
    );

    return NextResponse.json({
      success: true,
      messageId: sendMessageResponse.data.result.message_id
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

function formatDateTime(isoString) {
    const daysInArabic = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
    const amPmArabic = { AM: "صباحًا", PM: "مساءً" };

    const date = new Date(isoString);

    // Extract components
    const fullDate = date.toISOString().split("T")[0]; // Get YYYY-MM-DD format
    const dayName = daysInArabic[date.getDay()];
    let hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, "0");

    // Convert to 12-hour format
    const period = hours >= 12 ? amPmArabic.PM : amPmArabic.AM;
    hours = hours % 12 || 12;

    return {
        date: fullDate,   // Returns YYYY-MM-DD
        dayName: dayName,
        time: `${hours}:${minutes}`,
        period: period
    };
}
