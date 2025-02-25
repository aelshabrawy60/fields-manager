// app/api/route.ts
import { supabase } from '@/lib/supabase'
import { NextResponse } from 'next/server'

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
  const requiredParams = ['id']
  const missingParams = requiredParams.filter(param => !body[param])

  if (missingParams.length > 0) {
    return NextResponse.json({ 
        error: "Missing required parameters",
        details: `Missing: ${missingParams.join(', ')}`
    }, { status: 400 })
  
  }

  
  const payload = body
  
  const result = await removeStaticSlot(payload.id)

  if(!result){
    return NextResponse.json({ message: "failed" }, {status: 400})
  }
  return NextResponse.json({ message: `تم ازالة بنجاح` }, {status: 200})
}


async function removeStaticSlot(id){
  const {data, error} = await supabase.from('StaticSlots').delete().eq("id", id)
  if(error){
    console.log(error)
    return false
  }
  console.log(data)
  return true
}