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
    const requiredParams = ['id']
    const missingParams = requiredParams.filter(param => !body[param])
    
    if (missingParams.length > 0) {
        return NextResponse.json({ 
            error: "Missing required parameters",
            details: `Missing: ${missingParams.join(', ')}`
        }, { status: 400 })
    }

    const { id } = body

    const response = await confirmSlot(id)

    if(!response){
        return NextResponse.json({ message: `حدث خطاء`}, {status: 400})
    }

    return NextResponse.json({ message: `تم التأكيد `}, {status: 200})

}

async function confirmSlot(id) {
    const {data, error} = await supabase.from("Slots").update([{"status": "confirmed"}]).eq("id", id)

    if(error){
        console.log(error)
        return false

    }
    console.log(data)
    return true
}