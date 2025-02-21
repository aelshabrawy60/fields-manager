import { error } from 'console'
import {supabase} from '../../../lib/supabase'
import { NextResponse } from 'next/server'
import {checkIfSlotInThePast, isSlotCanStillBeChanged} from '../check/helpers/checkHelpers.js'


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
    const requiredParams = ['phone', 'groupId', 'currentDate']
    const missingParams = requiredParams.filter(param => !body[param])

    if (missingParams.length > 0) {
        return NextResponse.json({ 
            error: "Missing required parameters",
            details: `Missing: ${missingParams.join(', ')}`
        }, { status: 400 })
      
    }

    const payload = body

    
    

    const {data, error} = await supabase
        .from('Slots')
        .select('id, from, field_id')
        .eq('phone', payload.phone)
        .eq('group_id', payload.groupId)
    
    console.log(data)
    // if user has no slot

    if(data.length < 1){
        return NextResponse.json({message : "لا يوجد حجز بهذا الرقم"}, {status: 400})
    }

    // if user have 1 slot

    if(data.length == 1){

        
        if(checkIfSlotInThePast(payload.currentDate, data[0].from)){
            return NextResponse.json({message: "لا يمكنك الغاء حجز من الماضي"}, {status: 400})
        }

        if(! await canCanceld(data[0].field_id, payload.currentDate, data[0].from)){
            return NextResponse.json({message: `لا يمكنك الغاء الحجز`}, {status: 400})
        }

        const response = await deleteSlot(data[0].id, payload.phone)
        if(response){
            return NextResponse.json({message : "تم الغاء الحجز"}, {status: 200})
        }
    }
    // if user have more than one

    if(payload.slotId){

        if(! await checkIfSlotBelongsToThePhone(payload.slotId, payload.phone)){
            return NextResponse.json({message : "لا يوجد حجز لهذا الرقم بهذا الID"}, {status: 400})
        }
        
        const slotObject = data.find(item => item.id == payload.slotId)

        if(checkIfSlotInThePast(payload.currentDate, slotObject.from)){
            return NextResponse.json({message: "لا يمكنك الغاء حجز من الماضي"}, {status: 400})
        }

        if(! await canCanceld(slotObject.field_id, payload.currentDate, slotObject.from)){

            return NextResponse.json({message: `لا يمكنك الغاء الحجز`}, {status: 400})
        }
        
        const response = await deleteSlot(payload.slotId, payload.phone)
        if(response){
            return NextResponse.json({message : "تم الغاء الحجز"}, {status: 200})
        }
    }else{
        return NextResponse.json({message: `يوجد اكثر من حجز لهذا الشخص ${JSON.stringify(data)}`})
    }
    
    return NextResponse.json({message: "ss"})
    
}

async function deleteSlot(id, phone) {
    const {data, error} = await supabase.from('Slots').delete().eq("id", id).eq("phone", phone)
    if(error){
        console.log(error)
        return false
    }
    return true
}

async function checkIfSlotBelongsToThePhone(id, phone) {
    const {data, error} = await supabase.from('Slots').select('id').eq('id', id).eq("phone", phone)
    if(error){
        return false
    }
    if(data.length > 0){
        return true
    }
    return false
}


async function canCanceld(field_id, currentDate, slotDate) {
    const {data, error} = await supabase.from('Fields').select('min_to_cancel').eq('id', field_id)

    
    if(isSlotCanStillBeChanged(currentDate, slotDate, data[0].min_to_cancel)){
        return true
    }
    return false
}