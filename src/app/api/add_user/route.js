import { NextResponse } from "next/server";
import { supabase } from '@/lib/supabase'
import { error } from "console";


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

    const { phone, name,  groupId } = body
    
    const {data, error} = await supabase.from('Users').select("id").eq("group_id", groupId).eq("phone", phone)

    if(data.length > 0){
        return NextResponse.json({ message: `هذ الرقم مسجل بالفعل`}, {status: 402})
    }

    

    const response = await addUser(phone, name,  groupId)

    if(!response){
        return NextResponse.json({ message: `حدث خطاء`}, {status: 400})
    }
    if(response === 12){
        return NextResponse.json({ message: `هذ الرقم مسجل بالفعل`}, {status: 402})
    }
    return NextResponse.json({ message: `تم اضافة ${name}`}, {status: 200})

}

async function addUser(phone, name, groupId) {
    const {data, error} = await supabase.from("Users").insert([{phone: phone, name: name, group_id: groupId}])

    if(error){
        if(error.code == '23505'){
            return 12
        }
        console.log(error)
        return false
        
    }
    console.log(data)
    return true
}