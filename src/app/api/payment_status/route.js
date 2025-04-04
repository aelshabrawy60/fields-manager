// app/api/payment/create/route.js
import { NextResponse } from 'next/server';
import {supabase} from '../../../lib/supabase'


const BASE_URL = "https://gate.sha7nawy.com/api";
const PUBLIC_KEY = "S4Ka2zABSYT0pUnc3JlodWg5XO4Kck2QHc3L6a0yMQ85w9YcdIgYIlV1deGaiDYrKn8oGFFRXnaQICNDPHTZFq8pAEJT4y9lYSl7"

export async function POST(request) {
  try {
    // Parse the request body
    const body = await request.json();
    
    // Validate required fields
    const { transactionId, status } = body;
    
    if (!transactionId || !status) {
      return NextResponse.json(
        { 
          error: "Missing required fields", 
          message: "Number and amount are required" 
        }, 
        { status: 400 }
      );
    }
    
    

    const result = await updateStatus(status, transactionId)
    
    if (!result){
      return NextResponse.json(
        { 
          error: "Failed to update payment", 
          message: "failed to update payment"
        },
        { status: 500 }
      );
    }
    // Return the response from the Sha7nawy API
    return NextResponse.json({message: "updated sucessfully"}, { status: response.status });
    
  } catch (error) {
    console.error('Error creating payment:', error);
    return NextResponse.json(
      { 
        error: "Failed to create payment", 
        message: error.message 
      }, 
      { status: 500 }
    );
  }
}


async function updateStatus(status, transactionId){

  const {data, error} = await supabase.from("DownPayments").update({"status": status}).eq("transaction_id", transactionId)

  if (error){
    console.log(error)
    return null
  }

  return true
}