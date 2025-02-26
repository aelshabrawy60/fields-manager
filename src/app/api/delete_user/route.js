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
    const requiredParams = ['userId']
    const missingParams = requiredParams.filter(param => !body[param])
    
    if (missingParams.length > 0) {
        return NextResponse.json({ 
            error: "Missing required parameters",
            details: `Missing: ${missingParams.join(', ')}`
        }, { status: 400 })
    }

    const {userId} = body

    const result = await deleteUser(userId)


    if(!result){
        return NextResponse.json({message: "failed"}, {status: 400})
    }
    return NextResponse.json({message: "deleted succesfully"}, {status: 200})


}

async function deleteUser(userId) {
    const {error} = await supabase.from("Users").delete().eq("id", userId)

    if(error){
        console.log(error)
        return false
    }

    return true
}