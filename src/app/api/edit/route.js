import {supabase} from '../../../lib/supabase'
import { NextResponse } from 'next/server'
import {convertInputsToSupabaseDate, isSlotCanStillBeChanged, convertTo12HourFormatArabic, getDayNameInArabic} from '../check/helpers/checkHelpers'
import { isDepositLessorEqualToOldDeposit } from './helpers';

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
    const requiredParams = ['phone', 'groupId', 'newFrom', 'newTo', 'newDay', 'newFieldId', 'currentDate']
    const missingParams = requiredParams.filter(param => !body[param])

    if (missingParams.length > 0) {
        return NextResponse.json({ 
            error: "Missing required parameters",
            details: `Missing: ${missingParams.join(', ')}`
        }, { status: 400 })
      
    }

    const payload = body
    

    // fetch slot
    const {data, error} = await supabase
        .from('Slots')
        .select('id, from, field_id')
        .eq('id', payload.slotId)
        .single()

    
    // console.log(data)
    // // if user has no slot

    // if(data.length < 1){
    //     return NextResponse.json({message : "لا يوجد حجز بهذا الرقم"}, {status: 400})
    // }

    // // if user have 1 slot

    // if(data.length == 1){

    //     if(! await canEditd(data[0].field_id, payload.currentDate, data[0].from)){
    //         return NextResponse.json({message: `لا يمكنك تعديل الحجز`}, {status: 400})
    //     }

    //     const response = await editSlot(data[0].id, payload.newFrom, payload.newTo, payload.newDay, payload.newFieldId, payload.currentDate)
    //     if(response ==  true){
    //         return NextResponse.json({message : `تم تغيير الحجز الي يوم ${getDayNameInArabic(payload.newDay)} ${payload.newDay} من ${convertTo12HourFormatArabic(payload.newFrom)} الي ${convertTo12HourFormatArabic(payload.newTo)}`}, {status: 200})
    //     }else{
    //         return NextResponse.json({message: response}, {status: 400})
    //     }
    // }
    // if user have more than one

    if(payload.slotId){

        if(! await checkIfSlotBelongsToThePhone(payload.slotId, payload.phone)){
            return NextResponse.json({message : "لا يوجد حجز لهذا الرقم بهذا الID"}, {status: 400})
        }

        const slotObject = data

        if(!await canEditd(slotObject.field_id, payload.currentDate, slotObject.from) && !payload.isAdmin){
            return NextResponse.json({message: `لم يعد يمكنك تعديل الحجز`}, {status: 400})
        }

        const response = await editSlot(payload.slotId, payload.newFrom, payload.newTo, payload.newDay, payload.newFieldId, payload.currentDate, payload.isAdmin)
        if(response == true){
            return NextResponse.json({message : `تم تغيير الحجز الي يوم ${getDayNameInArabic(payload.newDay)} ${payload.newDay} من ${convertTo12HourFormatArabic(payload.newFrom)} الي ${convertTo12HourFormatArabic(payload.newTo)}`}, {status: 200})
        }else{
            return NextResponse.json({message: response}, {status: 400})
        }

    }else{
        return NextResponse.json({message: `يوجد اكثر من حجز لهذا الشخص ${JSON.stringify(data)}`})
    }
        
}

async function editSlot(id, newFrom, newTo, newDay, newFieldId, currentDate, isAdmin = false) {
    const {fromTimestamp, toTimestamp} = convertInputsToSupabaseDate(newDay, newFrom, newTo)

    // check if the slot avaliabel

    const payload = {
        from: newFrom,
        to: newTo,
        day: newDay,
        tableId: newFieldId,
        currentDate: currentDate,
        ignores: id,
        isAdmin: isAdmin
    }

    console.log("day", payload.day)
    let checkResult = null
    try{
        const response = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL}/api/check`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        });
    
        
        
        const data = await response.json();
        checkResult = data

        
        if(response.status == 400){
            return data.message
        }else if(response.ok){
          if(!data.message){
            return 'الموعد مشغول'
          }
        }else{
          return data.message
        }
        
        
      }catch(err){
        return err;
      }


      if(!payload.isAdmin){
        // check if can edit beacuse of deposit price
        const isEditable = await isDepositLessorEqualToOldDeposit(id, checkResult.depositPrice)

        console.log("isEditable", isEditable)
        if(!isEditable){
            return 'لا يمكن تعديل الحجز الي حجز يتطلب عربون اكبر من المدفوع'
        }
      }
      

      const {data, error} = await supabase.from('Slots').update({"from" : fromTimestamp, "to": toTimestamp, "field_id": newFieldId, "total_price": checkResult.totalPrice}).eq("id", id)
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


async function canEditd(field_id, currentDate, slotDate) {
    const {data, error} = await supabase.from('Fields').select('min_to_edit').eq('id', field_id)

    if(isSlotCanStillBeChanged(currentDate, slotDate, data[0].min_to_edit)){
        return true
    }
    return false
}