import { NextResponse } from "next/server";
import { supabase } from '@/lib/supabase'
import { toDate } from "date-fns";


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
    const requiredParams = ['fieldId', 'currentDate']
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

async function getDays(fieldId) {
    const {data, error} = await supabase.from("Fields").select("available_to").eq("id", fieldId)

    if(error){
        console.log(error)
    }


    if(data.length < 1){
        return false
    }
    console.log(data)
    return data[0].available_to
}


function calcFromAndToDays(currentDate, workingTo, workingFrom, available_to) {
    let current = new Date(currentDate);
  
    console.log('current date', currentDate);
    const hours = getHourWithDecimal(current); // Pass the Date object, not the string
  
    if (workingTo < workingFrom) {
      if (hours >= 0 && hours < workingTo) {
        current.setDate(current.getDate() - 1); // Set date directly
      }
    }
    
    let fromDate = current;
    let toDate = new Date(current); // Create a new Date object
    toDate.setDate(toDate.getDate() + available_to); // Set date directly
    
    return { fromDate, toDate };
}
  
function getHourWithDecimal(date) {
    const hours = date.getHours(); // Add parentheses
    const minutes = date.getMinutes(); // Add parentheses
    return hours + minutes / 60;
}

function getDatesInRange(startDate, endDate) {
    let dates = [];
    let currentDate = new Date(startDate); // Clone the start date
  
    while (currentDate <= endDate) {
        // Format the date as "DD-MM-YYYY"
        const day = String(currentDate.getDate()).padStart(2, '0');
        const month = String(currentDate.getMonth() + 1).padStart(2, '0');
        const year = currentDate.getFullYear();
        const dateString = `${day}-${month}-${year}`;
        
        dates.push(dateString);
        currentDate.setDate(currentDate.getDate() + 1); // Move to the next day
    }
  
    return dates;
}