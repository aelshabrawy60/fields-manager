import {supabase} from '../../../lib/supabase'
import { NextResponse } from 'next/server'

export async function POST(request) {
    let body;

    try {
        body = await request.json()
    } catch (error) {
        return NextResponse.json({ 
            error: "Invalid request body",
            details: "Request body must be valid JSON"
        }, { status: 400 })
    }
    
    // Validate required parameters
    const requiredParams = ['phone', 'groupId', 'slotId', 'fieldId', 'slotDuration']
    const missingParams = requiredParams.filter(param => !body[param])

    if (missingParams.length > 0) {
        return NextResponse.json({ 
            error: "Missing required parameters",
            details: `Missing: ${missingParams.join(', ')}`
        }, { status: 400 })
    }

    const { phone, groupId, slotId, fieldId, slotDuration } = body;

    const transaction_id = generatePaymentId(phone, slotId)
    const depositInfo = await fetchDepositInfo(fieldId)
    const payment_amount = slotDuration *  depositInfo.hour_deposit_amount

    
    try {
        
        const payment = await creatPayment(groupId, fieldId, payment_amount, slotId, transaction_id, phone, depositInfo.depoist_wait_duration)
        
        if(payment){
            return NextResponse.json({ message: "paymend has added" , id: transaction_id, duration: depositInfo.depoist_wait_duration}, { status: 200 });
        }

        return NextResponse.json({ message: "error happed" }, { status: 500 });

    } catch (error) {
        console.error("Database operation failed:", error);
        return NextResponse.json({ message: "Error occurred", details: error.message }, { status: 500 });
    }
}


async function creatPayment(groupId, fieldId, amount, slot_id, transaction_id, phone, valid_duration){
    const {data, error} = await supabase.from("DownPayments").insert([{status: "pending", slot_id: slot_id, group_id: groupId, field_id: fieldId, amount: amount, transaction_id: transaction_id, client_phone: phone, valid_duration: valid_duration}]);

    if(error){
        console.log(error)
        return null
    }

    return true
}


function generatePaymentId(phone, slotId) {
    const timestamp = Date.now(); // Current timestamp
    const uniqueString = `${phone}-${slotId.toString()}-${timestamp}`;
    
    // Generate a hash for uniqueness
    return btoa(uniqueString).replace(/[^a-zA-Z0-9]/g, '');
}

async function fetchDepositInfo(fieldId) {
    const {data, error} = await supabase.from("Fields").select("hour_deposit_amount, depoist_wait_duration").eq("id", fieldId)

    if (error){
        return null
    }

    return data[0]
}