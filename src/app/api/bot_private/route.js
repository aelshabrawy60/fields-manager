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
    const requiredParams = ['id']
    const missingParams = requiredParams.filter(param => !body[param])
    
    if (missingParams.length > 0) {
        return NextResponse.json({ 
            error: "Missing required parameters",
            details: `Missing: ${missingParams.join(', ')}`
        }, { status: 400 })
    }

    const { id, isPrivate} = body

    const response = await editBot(id, isPrivate)

    if(!response){
        return NextResponse.json({ message: `حدث خطاء`}, {status: 400})
    }

    return NextResponse.json({ message: `تم تعديل `}, {status: 200})

}

async function editBot(id, isPrivate) {
    const {data, error} = await supabase.from("Bots").update([{"private": isPrivate}]).eq("id", id)

    if(error){
        console.log(error)
        return false

    }
    console.log(data)
    return true
}