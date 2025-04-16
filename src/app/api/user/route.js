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

    const userData = await getUserData(phone, groupId)

    if(userData){
        return NextResponse.json({ message: userData.name, userData: userData}, {status: 200})
    }

    return NextResponse.json({ message: "هذا المستخدم غير مسجل"}, {status: 400})

}

async function getUserData(phone, groupId) {
    console.log(phone)
    const {data, error} = await supabase.from("Users").select("name, cancel_count, book_count, need_deposit").eq("phone", phone).eq("group_id", groupId)

    if(error){
        console.log(error)
    }


    if(data.length < 1){
        return false
    }
    console.log(data)
    return data[0]
}