// src/app/api/send_telegram_message/route.js
import { NextResponse } from 'next/server';
import axios from 'axios';

export async function POST(request) {
  try {
    const body = await request.json();
    const { username, message } = body;
    
    // Validate inputs
    if (!username || !message) {
      return NextResponse.json(
        { error: 'Username and message are required' },
        { status: 400 }
      );
    }

    // Telegram bot token
    const botToken = "7814850649:AAGf4nAZXcJME-jiHlC7Td917yNVW1g_UF8";
    
    // First, get chat ID from username
    const getChatResponse = await axios.get(
      `https://api.telegram.org/bot${botToken}/getChat`,
      { params: { chat_id: `@${username.replace('@', '')}` } }
    );

    const chatId = getChatResponse.data.result.id;

    // Prepare message text - stringify the message object if it's not a string
    const messageText = typeof message === 'string' 
      ? message 
      : JSON.stringify(message, null, 2);

    // Send message using the chat ID
    const sendMessageResponse = await axios.post(
      `https://api.telegram.org/bot${botToken}/sendMessage`,
      {
        chat_id: chatId,
        text: messageText,
      }
    );

    return NextResponse.json({
      success: true,
      messageId: sendMessageResponse.data.result.message_id
    });
  } catch (error) {
    console.error('Error sending Telegram message:', error.response?.data || error.message);
    
    return NextResponse.json(
      {
        error: 'Failed to send message',
        details: error.response?.data || error.message
      },
      { status: 500 }
    );
  }
}