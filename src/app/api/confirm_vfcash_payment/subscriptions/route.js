// app/api/payment/confirm/route.js
import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/utils/supabase/service';
import { enableSubscription } from '../../../../utils/subscriptions/subscriptions';
const BASE_URL = "https://gate.sha7nawy.com/api";
const PUBLIC_KEY = "S4Ka2zABSYT0pUnc3JlodWg5XO4Kck2QHc3L6a0yMQ85w9YcdIgYIlV1deGaiDYrKn8oGFFRXnaQICNDPHTZFq8pAEJT4y9lYSl7"

export async function POST(request) {
  try {
    // Parse the request body
    const body = await request.json();
    
    // Validate required fields
    const { ref_code } = body;
    
    console.log(ref_code)
    if (!ref_code) {
      return NextResponse.json(
        { 
          error: "Missing required field", 
          message: "Reference code is required" 
        }, 
        { status: 400 }
      );
    }
    
    // Prepare the request to Sha7nawy API
    const headers = {
      "Accept": "application/json",
      "Authorization": PUBLIC_KEY,
      "Content-Type": "application/json"
    };
    
    // Forward the request to the Sha7nawy API
    const response = await fetch(`${BASE_URL}/payment/confirm`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ ref_code }),
      cache: 'no-store'
    });
    
    // Parse the response
    const data = await response.json();
    console.log("confiramtionData", data)
    if(data.status == true){
      const result = await updateTrackId(data.data.id, ref_code, "confirmed")
      const enable = await enableSubscription(ref_code)

      if(result && enable.success){
        return NextResponse.json(data, { status: response.status });
      }
    }
    // Return the response from the Sha7nawy API
    return NextResponse.json(data, { status: response.status });
    
  } catch (error) {
    console.error('Error confirming payment:', error);
    return NextResponse.json(
      { 
        error: "Failed to confirm payment", 
        message: error.message 
      }, 
      { status: 500 }
    );
  }
}

async function updateTrackId(id, ref_code, status) {
  const {data, error} = await supabaseAdmin.from("subscriptions_deposits").update({"vf_cash_track_id": id, "status": status}).eq("vf_cash_transaction_id", ref_code).select()

  if (error){
    console.log(error)
    return null
  }

  console.log("dtaaa", data)

  return true
}