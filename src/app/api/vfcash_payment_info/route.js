// app/api/payment/[id]/route.js
import { NextResponse } from 'next/server';

const BASE_URL = "https://gate.sha7nawy.com/api";
const SECRET_KEY = "27iu0A2zWbp0K6HIZl9y0eGphSeFYIAfP0dSvwHJxM6sWwJRlcyIcPmLWD7XrtCoHfaTI62QlMTYaX5in84kDdIPLMwXfWLlMg6s";

export async function POST(request) {
  try {
    const body = await request.json();
    const id = body.id;
    
    console.log(id)

    if (!id) {
      return NextResponse.json(
        { 
          error: "Missing transaction ID", 
          message: "Transaction ID is required" 
        }, 
        { status: 400 }
      );
    }
    
    // Prepare the request to Sha7nawy API
    const headers = {
      "Accept": "application/json",
      "Content-Type": "application/json",
      "Authorization": SECRET_KEY,
    };
    
    // Forward the request to the Sha7nawy API
    // Forward the request to the Sha7nawy API
    const response = await fetch(`${BASE_URL}/payment/${id}`, {
      method: 'GET',
      headers,
      cache: 'no-store'
    });
    
    // Parse the response
    const data = await response.json();

    console.log(data)
    
    // Return the response from the Sha7nawy API
    return NextResponse.json(data, { status: response.status });
    
  } catch (error) {
    console.error('Error processing payment:', error);
    return NextResponse.json(
      { 
        error: "Failed to process payment information", 
        message: error.message 
      }, 
      { status: 500 }
    );
  }
}