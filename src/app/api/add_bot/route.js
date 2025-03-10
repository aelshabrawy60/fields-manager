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
    const requiredParams = ['groupId', 'phoneNumber', 'phoneId', 'token', 'active', 'fields', 'name', 'type']
    const missingParams = requiredParams.filter(param => !body[param])
    
    if (missingParams.length > 0) {
        return NextResponse.json({ 
            error: "Missing required parameters",
            details: `Missing: ${missingParams.join(', ')}`
        }, { status: 400 })
    }

    const { groupId, phoneNumber, phoneId, token, active, fields, name, type} = body

    const response = await addBot(groupId, phoneNumber, phoneId, token, fields, name, type)

    if(!response){
        return NextResponse.json({ message: `حدث خطاء`}, {status: 400})
    }

    return NextResponse.json({ message: `تم اضافة ${name}`}, {status: 200})

}

async function addBot(groupId, phoneNumber, phoneId, token, active, fields, name, type) {
    const {data, error} = await supabase.from("Bots").insert([{name: name, group_id: groupId, phone_number: phoneNumber, phone_id: phoneId, token: token, active: active, fields: fields, type: type}])

    if(error){
        console.log(error)
        return false

    }
    console.log(data)
    return true
}