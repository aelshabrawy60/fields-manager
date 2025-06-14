import { supabaseAdmin } from '../../../../utils/supabase/service';
import { NextResponse } from 'next/server'
import { getPlanPrice } from '../../../../utils/subscriptions/pricing';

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
    const requiredParams = ['groupId', 'subscriptionType', 'duration']
    const missingParams = requiredParams.filter(param => !body[param])

    if (missingParams.length > 0) {
        return NextResponse.json({ 
            error: "Missing required parameters",
            details: `Missing: ${missingParams.join(', ')}`
        }, { status: 400 })
    }

    const { subscriptionType, groupId, duration } = body;

    const transaction_id = generatePaymentId(groupId, subscriptionType)
    const payment_amount = getPlanPrice(subscriptionType, duration)

    
    try {
        const payment = await creatPayment(groupId, subscriptionType, payment_amount, duration, transaction_id)
        
        if(payment){
            return NextResponse.json({ message: "paymend has added" , link: `${process.env.NEXT_PUBLIC_SITE_URL}/sub-payments/${transaction_id}`}, { status: 200 });
        }

        return NextResponse.json({ message: "error happed" }, { status: 500 });

    } catch (error) {
        console.error("Database operation failed:", error);
        return NextResponse.json({ message: "Error occurred", details: error.message }, { status: 500 });
    }
}


async function creatPayment(groupId, subscriptionType, amount, duration, transaction_id){
    const {data, error} = await supabaseAdmin.from("subscriptions_deposits").insert([{status: "pending", subscription_type: subscriptionType, group_id: groupId, amount: amount, transaction_id: transaction_id, duration, is_enabled: false}]);

    if(error){
        console.log(error)
        return null
    }

    return true
}


function generatePaymentId(groupId, subscriptionType) {
    const timestamp = Date.now(); // Current timestamp
    const uniqueString = `${groupId}-${subscriptionType.toString()}-${timestamp}`;
    
    // Generate a hash for uniqueness
    return btoa(uniqueString).replace(/[^a-zA-Z0-9]/g, '');
}


export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const transactionId = searchParams.get("transactionId");

    if (!transactionId) {
        return NextResponse.json({
            error: "Missing required parameters",
            details: "Missing: transactionId"
        }, { status: 400 });
    }

    const paymentInfo = await getPayment(transactionId);

    return NextResponse.json({ paymentInfo }, { status: 200 });
}

async function getPayment(transactionId) {
    const { data, error } = await supabaseAdmin
        .from("subscriptions_deposits")
        .select("*")
        .eq("transaction_id", transactionId);

    if (error) {
        console.error(error);
    }

    return data?.[0];
}
