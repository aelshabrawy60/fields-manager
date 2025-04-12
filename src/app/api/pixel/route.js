// app/api/facebook-conversion/route.js
import { NextResponse } from 'next/server';
import axios from 'axios';

export async function POST(request) {
  const { eventName, eventData, userData } = await request.json();
  
  try {
    // Facebook Conversion API endpoint
    const endpoint = `https://graph.facebook.com/v17.0/${process.env.FB_PIXEL_ID}/events`;
    
    // Generate a unique event ID
    const eventId = `${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    
    // Format the data for Facebook
    const data = {
      data: [
        {
          event_name: eventName,
          event_time: Math.floor(Date.now() / 1000),
          event_id: eventId,
          event_source_url: request.headers.get('referer') || '',
          action_source: 'website',
          user_data: userData,
          custom_data: eventData
        }
      ],
      access_token: process.env.FB_ACCESS_TOKEN,
      test_event_code: process.env.NODE_ENV === 'development' ? process.env.FB_TEST_EVENT_CODE : undefined
    };

    // Send the event to Facebook
    const response = await axios.post(endpoint, data);
    
    return NextResponse.json({ success: true, fbResponse: response.data });
  } catch (error) {
    console.error('Facebook Conversion API Error:', error.response?.data || error.message);
    return NextResponse.json(
      { message: 'Error sending event to Facebook', error: error.response?.data || error.message },
      { status: 500 }
    );
  }
}