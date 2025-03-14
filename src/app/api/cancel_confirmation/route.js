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
    const requiredParams = ['groupId', 'phone']
    const missingParams = requiredParams.filter(param => !body[param])
    
    if (missingParams.length > 0) {
        return NextResponse.json({ 
            error: "Missing required parameters",
            details: `Missing: ${missingParams.join(', ')}`
        }, { status: 400 })
    }

    const { groupId , phone} = body

    const response = await cancelConfirmation(groupId , phone)

    if(!response){
        return NextResponse.json({ message: `حدث خطاء`}, {status: 400})
    }

    return NextResponse.json({ message: `تم الالغاء ${intent}`}, {status: 200})

}

async function cancelConfirmation(groupId , phone) {
    const confirmation = {
        "canceld": true
    }

    console.log(confirmation, groupId, phone)
    const {data, error} = await supabase.from("chats").update([{"open_confirmation": confirmation}]).eq("phone", phone).eq("group_id", groupId)

    if(error){
        console.log(error)
        return false

    }
    console.log(data)
    return true
}