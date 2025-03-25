// pages/api/sendTelegram.js
import axios from 'axios';

export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { username, message } = req.body;
    
    // Validate inputs
    if (!username || !message) {
      return res.status(400).json({ error: 'Username and message are required' });
    }

    // Your Telegram bot token should be stored in environment variables
    const botToken = "7814850649:AAGf4nAZXcJME-jiHlC7Td917yNVW1g_UF8";
    
    if (!botToken) {
      return res.status(500).json({ error: 'Bot token not configured' });
    }

    // First, get chat ID from username
    // Note: This requires your bot to have had interaction with the user before
    const getChatResponse = await axios.get(
      `https://api.telegram.org/bot${botToken}/getChat`,
      { params: { chat_id: `@${username.replace('@', '')}` } }
    );

    const chatId = getChatResponse.data.result.id;

    // Send message using the chat ID
    const sendMessageResponse = await axios.post(
      `https://api.telegram.org/bot${botToken}/sendMessage`,
      {
        chat_id: chatId,
        text: message,
      }
    );

    return res.status(200).json({
      success: true,
      messageId: sendMessageResponse.data.result.message_id
    });
  } catch (error) {
    console.error('Error sending Telegram message:', error.response?.data || error.message);
    
    return res.status(500).json({
      error: 'Failed to send message',
      details: error.response?.data || error.message
    });
  }
}