import { NextResponse } from "next/server";
import { supabase } from '@/lib/supabase'
import { id } from "date-fns/locale";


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
    const requiredParams = ['id', 'phoneNumber', 'phoneId', 'token', 'fields', 'name']
    const missingParams = requiredParams.filter(param => !body[param])
    
    if (missingParams.length > 0) {
        return NextResponse.json({ 
            error: "Missing required parameters",
            details: `Missing: ${missingParams.join(', ')}`
        }, { status: 400 })
    }

    const { id, phoneNumber, phoneId, token, active, fields, name} = body

    const response = await editBot(id, phoneNumber, phoneId, token, active, fields, name)

    if(!response){
        return NextResponse.json({ message: `حدث خطاء`}, {status: 400})
    }

    return NextResponse.json({ message: `تم تعديل ${name}`}, {status: 200})

}

async function editBot(id, phoneNumber, phoneId, token, active, fields, name) {
    const {data, error} = await supabase.from("Bots").update([{"name": name, "phone_number": phoneNumber, "phone_id": phoneId, "token": token, "active": active, "fields": fields, "name": name}]).eq("id", id)

    if(error){
        console.log(error)
        return false

    }
    console.log(data)
    return true
}