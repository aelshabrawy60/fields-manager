// 1- fetch slots
// 2- calc income 
// 3- fetch expensess
// 4- minues expensess

import { NextResponse } from "next/server";


export async function POST(request) {

  return NextResponse.json({ records: "ss" }, { status: 200 });
}

function startEndTimestamps(from, to, working_from, working_to) {
    // Parse date inputs
    const fromDate = new Date(from);
    const toDate = new Date(to);
    
    // Parse working hours
    const [fromHours, fromMinutes] = working_from.split(':').map(Number);
    const [toHours, toMinutes] = working_to.split(':').map(Number);
    
    // Set the working hours on the dates
    const startTimestamp = new Date(fromDate);
    startTimestamp.setHours(fromHours, fromMinutes, 0, 0);
    
    const endTimestamp = new Date(toDate);
    endTimestamp.setHours(toHours, toMinutes, 0, 0);
    
    // If end time is earlier than start time, it means we cross midnight
    // So add a day to the end timestamp
    if (toHours < fromHours || (toHours === fromHours && toMinutes < fromMinutes)) {
      endTimestamp.setDate(endTimestamp.getDate() + 1);
    }
    
    // Format the timestamps in required format: YYYY-MM-DD HH:MM:SS
    const formatTimestamp = (date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      const seconds = String(date.getSeconds()).padStart(2, '0');
      
      return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    };
    
    return {
      from: formatTimestamp(startTimestamp),
      to: formatTimestamp(endTimestamp)
    };
}

async function fetchSlot(){

}