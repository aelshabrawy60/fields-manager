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
    const requiredParams = ['phone' , 'groupId']
    const missingParams = requiredParams.filter(param => !body[param])
    
    if (missingParams.length > 0) {
        return NextResponse.json({ 
            error: "Missing required parameters",
            details: `Missing: ${missingParams.join(', ')}`
        }, { status: 400 })
    }

    const { phone, groupId } = body

    const name = await getUserName(phone, groupId)

    if(name){
        return NextResponse.json({ message: name}, {status: 200})
    }

    return NextResponse.json({ message: "هذا المستخدم غير مسجل"}, {status: 400})

}

async function getUserName(phone, groupId) {
    console.log(phone)
    const {data, error} = await supabase.from("Users").select("name").eq("phone", phone).eq("group_id", groupId)

    if(error){
        console.log(error)
    }


    if(data.length < 1){
        return false
    }
    console.log(data)
    return data[0].name
}