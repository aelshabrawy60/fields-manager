import { NextResponse } from "next/server";
import { supabase } from '@/lib/supabase'


export async function POST(request){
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
    const requiredParams = ['transactionId']
    const missingParams = requiredParams.filter(param => !body[param])
    
    if (missingParams.length > 0) {
        return NextResponse.json({ 
            error: "Missing required parameters",
            details: `Missing: ${missingParams.join(', ')}`
        }, { status: 400 })
    }

    const {transactionId} = body

    const paymentInfo = await getPayment(transactionId)


    return NextResponse.json({paymentInfo}, {status: 200})
}

async function getPayment(transactionId) {
    const {data, error} = await supabase.from("DownPayments").select("*").eq("transaction_id", transactionId)

    if(error){
        console.log(error)
    }

    console.log(data)
    return data
}