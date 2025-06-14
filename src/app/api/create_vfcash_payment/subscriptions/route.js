// app/api/payment/create/route.js
import { NextResponse } from 'next/server';
import {supabaseAdmin} from '../../../../utils/supabase/service'
import { da } from 'date-fns/locale';


const BASE_URL = "https://gate.sha7nawy.com/api";
const PUBLIC_KEY = "S4Ka2zABSYT0pUnc3JlodWg5XO4Kck2QHc3L6a0yMQ85w9YcdIgYIlV1deGaiDYrKn8oGFFRXnaQICNDPHTZFq8pAEJT4y9lYSl7"

export async function POST(request) {
  try {
    // Parse the request body
    const body = await request.json();
    
    // Validate required fields
    const { number, amount, client } = body;
    
    if (!number || !amount) {
      return NextResponse.json(
        { 
          error: "Missing required fields", 
          message: "Number and amount are required" 
        }, 
        { status: 400 }
      );
    }
    
    // Prepare the request payload - always use "vfcash" as method
    const payloadToSend = {
      number,
      amount,
      method: "vfcash", // Always set to "vfcash"
      client: client || "", // Include client if provided
      details: body.details || "" // Include details if provided
    };
    
    // Prepare the request to Sha7nawy API
    const headers = {
      "Accept": "application/json",
      "Authorization": PUBLIC_KEY,
      "Content-Type": "application/json"
    };
    
    // Forward the request to the Sha7nawy API
    const response = await fetch(`${BASE_URL}/payment/create`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payloadToSend),
      cache: 'no-store'
    });
    
    // Parse the response
    const data = await response.json();

    console.log(data)

    if(data.status == false){
      return NextResponse.json(
        {
          error: data.message, 
        }
        ,
        { 
          message: data.message
        },
        { status: 400 }
      );
    }
    const result = await updateVfcashTransactionId(data.data.reference, client)
    
    if (!result){
      return NextResponse.json(
        { 
          error: "Failed to create payment", 
          message: "can not update the vfcash transaction id"
        },
        { status: 500 }
      );
    }
    // Return the response from the Sha7nawy API
    return NextResponse.json(data, { status: response.status });
    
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


async function updateVfcashTransactionId(new_id, transactionId){
  console.log(transactionId)
  console.log(new_id)
  const {data, error} = await supabaseAdmin.from("subscriptions_deposits").update({"vf_cash_transaction_id": new_id}).eq("transaction_id", transactionId).select('*')

  if (error){
    console.log(error)
    return null
  }

  return true
}