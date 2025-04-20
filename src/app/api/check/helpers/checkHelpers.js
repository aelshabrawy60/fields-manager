
export function isDateWithinBookingWindow(day, currentDate, availableDuration) {
    if(availableDuration == null) {
        return true
    }
    
    const dayDate = dateStringtoObject(day)   
    const to_date = new Date(currentDate)

    to_date.setDate(to_date.getDate() + availableDuration)

    return dayDate <= to_date
}

function dateStringtoObject(dateString) {
    const [day, month, year] = dateString.split("-")
    const date = new Date(Date.UTC(year, month - 1, day))
    return date
}

export function convertInputsToSupabaseDate(day, from, to) {
    const [dayPart, monthPart, yearPart] = day.split('-');
    const formattedFromDate = `${yearPart}-${monthPart}-${dayPart}`;
    let formattedToDate = `${yearPart}-${monthPart}-${dayPart}`;

    if (convertTimeToMinutes(from) >= convertTimeToMinutes(to)) {
        const utcDate = new Date(`${formattedToDate}T00:00:00Z`); // Treat as UTC start of day
        utcDate.setUTCDate(utcDate.getUTCDate() + 1); // Safely add 1 day in UTC
        formattedToDate = utcDate.toISOString().slice(0, 10); // Get YYYY-MM-DD
    }

    return {
        fromTimestamp: `${formattedFromDate} ${from}:00`,
        toTimestamp: `${formattedToDate} ${to}:00`
    };
}


function convertToISOTime(timeString, day_) {
    day_ = new Date(day_)
    const year = day_.getFullYear()
    const month = String(day_.getMonth() + 1).padStart(2, '0')
    const day = String(day_.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}T${timeString}`
}

export async function isTimeSlotAvailable(dynamicSlots, staticSlots, checkRange, day) {
    const slots = mergeStaticAndDynamicSlots(day, dynamicSlots, staticSlots)
    const checkStart = new Date(checkRange.from)
    const checkEnd = new Date(checkRange.to)
  
    for (const reservation of slots) {
        const resStart = new Date(reservation.from)
        const resEnd = new Date(reservation.to)
  
        if (!(checkEnd <= resStart || checkStart >= resEnd)) {
            return false
        }
    }
  
    return true
}

export function mergeStaticAndDynamicSlots(day, dynamicSlots, staticSlotsData) {
    const slots = [...dynamicSlots]
    const dayDate = dateStringtoObject(day)
    const dayNum = dayDate.getDay()

    staticSlotsData.forEach(slot => {
        const isCanceled = isStaticSlotCanceld(slot, flipDate(day))

        if(isCanceled){
            console.log("canceld", slot)
            return
        }
        
        if(convertTimeToMinutes(slot.to) < convertTimeToMinutes(slot.from) && 
           (slot.day == dayNum || slot.day == dayNum - 1)) {
            if(slot.day == dayNum - 1) {
                const prevDate = new Date(dayDate)
                prevDate.setDate(prevDate.getDate() - 1)
                slot.from = convertToISOTime(slot.from, prevDate)
                slot.to = convertToISOTime(slot.to, dayDate)
                if(!isStaticSlotHasNotStartedYet(slot)){
                    slots.push(slot);
                }
            } else {
                const nextDate = new Date(dayDate)
                slot.from = convertToISOTime(slot.from, dayDate)
                nextDate.setDate(nextDate.getDate() + 1)
                slot.to = convertToISOTime(slot.to, nextDate)
                if(!isStaticSlotHasNotStartedYet(slot)){
                    slots.push(slot);
                }
            }
        } else if(slot.day == dayNum) {
            slot.from = convertToISOTime(slot.from, dayDate)
            slot.to = convertToISOTime(slot.to, dayDate)
            if(!isStaticSlotHasNotStartedYet(slot)){
                slots.push(slot);
            }
        }
    })

    return slots
}

function isStaticSlotCanceld(slot, day){
    const canceldDays = slot.canceld_days || []

    if(convertTimeToMinutes(slot.from) > convertTimeToMinutes(slot.to)){
        let beforeDate = new Date(day)
        beforeDate.setDate(beforeDate.getDate() - 1)
        beforeDate = beforeDate.toISOString().split('T')[0]

        console.log()
        const isInCurrentDay = canceldDays.includes(day);
        const isInNextDay = canceldDays.includes(beforeDate);
        return isInNextDay || isInCurrentDay
    }

    // Check if the given day is in the canceled days list
    console.log("canceld_day", canceldDays)
    console.log("day", day)

    return canceldDays.includes(day);
}

function isStaticSlotHasNotStartedYet(slot) {
    // Extract just the date part from slot.from timestamp
    let slotDatePart;
    
    // Handle both formats: "2025-03-04 20:00:00" and "2025-03-04T20:00:00"
    if (slot.from.includes(' ')) {
      slotDatePart = slot.from.split(' ')[0]; // Gets "2025-03-04" from "2025-03-04 20:00:00"
    } else if (slot.from.includes('T')) {
      slotDatePart = slot.from.split('T')[0]; // Gets "2025-03-04" from "2025-03-04T20:00:00"
    } else {
      // If neither format is found, return the original string
      slotDatePart = slot.from;
    }
    
    // Convert both dates to Date objects and compare
    // Set both to midnight to ensure we're only comparing dates, not times
    const slotDate = new Date(slotDatePart + 'T00:00:00');
    const startDate = new Date(slot.start_date + 'T00:00:00');
    
    console.log("startDate", startDate)
    console.log("slotDate", slotDate)
    // Compare the dates
    return startDate > slotDate;
}

export function mergeStaticAndDynamicSlotsForWorkingDayCustom(
    day,
    dynamicSlots,
    staticSlotsData,
    dayStart, // e.g. "12:00"
    dayEnd    // e.g. "04:00"
  ) {


    // Start with dynamic slots and add type field
    const slots = dynamicSlots.map(slot => ({
      ...slot,
      type: 0 // 0 for dynamic slots
    }));
    
    const dayDate = dateStringtoObject(day);
    console.log("firssssssssstDATE", dayDate)
    const dayNum = dayDate.getDay();
    console.log("day num", dayNum)
  
    // Convert custom boundaries to minutes
    const customStartMinutes = convertTimeToMinutes(dayStart);
    const customEndMinutes = convertTimeToMinutes(dayEnd);
    // Determine if working day spans midnight
    const spansMidnight = customEndMinutes <= customStartMinutes && customEndMinutes != 0;
  

    staticSlotsData.forEach(originalSlot => {
      // Work on a copy so we don't mutate the original
      const slot = { 
        ...originalSlot,
        type: 1 // 1 for static slots
      };
      
      const slotFromMinutes = convertTimeToMinutes(slot.from);
      const slotToMinutes = convertTimeToMinutes(slot.to);
      const slotCrosses = slotToMinutes < slotFromMinutes; // slot spans midnight?
      const isCanceled = isStaticSlotCanceld(slot, flipDate(day))
  
      if(isCanceled){
        return
      }
  
      if (spansMidnight) {
        // ───────────────
        // CASE 1: Static slots on the current day.
        if (slot.day === dayNum) {
          // For a non-crossing slot, include only if it starts at or after the custom start.
          if (!slotCrosses) {
            slot.from = convertToISOTime(slot.from, dayDate);
            slot.to = convertToISOTime(slot.to, dayDate);
            if(!isStaticSlotHasNotStartedYet(slot)){
                slots.push(slot);
            }
          }
          // For a crossing slot on the current day, adjust the "to" to the next day.
          if (slotCrosses && slotFromMinutes >= customStartMinutes) {
            slot.from = convertToISOTime(slot.from, dayDate);
            const nextDate = new Date(dayDate);
            nextDate.setDate(nextDate.getDate() + 1);
            slot.to = convertToISOTime(slot.to, nextDate);
            if(!isStaticSlotHasNotStartedYet(slot)){
                slots.push(slot);
            }
          }
        }
  
        // ───────────────
        // CASE 2: Static slots on the next day.
        // Only include slots from the next day if they start before the custom end.
        if (slot.day === (dayNum + 1) % 7 && !slotCrosses) {
          // check if slot is canceled but give it the next day
          
          const dayDate_ = dateStringtoObject(day);
          console.log("day", dayDate)
          dayDate_.setDate(dayDate_.getDate() + 1)

          console.log("the flipped date", dayDate_.toISOString().split('T')[0])
          console.log("slot", slot)
          const isCanceled = isStaticSlotCanceld(slot, dayDate_.toISOString().split('T')[0])
          console.log(isCanceled)
          if(isCanceled){
            return
          }          
          
          if (slotFromMinutes < customEndMinutes) {
            const nextDate = new Date(dayDate);
            nextDate.setDate(nextDate.getDate() + 1);
            slot.from = convertToISOTime(slot.from, nextDate);
            slot.to = convertToISOTime(slot.to, nextDate);

            console.log("sloooot", slot)
            if(!isStaticSlotHasNotStartedYet(slot)){
                slots.push(slot);
            }
          }
        }
  
        // Note: We have removed any logic that includes previous-day slots.
      } else {
        // ───────────────
        // CASE: Working day is within one calendar day.
        if (!slotCrosses && slot.day === dayNum) {
          if (slotFromMinutes >= customStartMinutes && slotToMinutes <= customEndMinutes || customEndMinutes == 0) {
            slot.from = convertToISOTime(slot.from, dayDate);
            slot.to = convertToISOTime(slot.to, dayDate);
            if(!isStaticSlotHasNotStartedYet(slot)){
                slots.push(slot);
            }
          }
        }
        // (If you want to handle crossing slots differently here, add logic as needed.)
        if (slotCrosses && slot.day === dayNum) {
            slot.from = convertToISOTime(slot.from, dayDate);
            const nextDate = new Date(dayDate);
            nextDate.setDate(nextDate.getDate() + 1);
            slot.to = convertToISOTime(slot.to, nextDate);
            if(!isStaticSlotHasNotStartedYet(slot)){
                slots.push(slot);
            }
        }else if(slotCrosses && slot.day === dayNum -1){
            const beforeDate = new Date(dayDate);
            beforeDate.setDate(beforeDate.getDate() - 1)
            slot.from = convertToISOTime(slot.from, beforeDate)
            slot.to = convertToISOTime(slot.to, dayDate);
            if(!isStaticSlotHasNotStartedYet(slot)){
                slots.push(slot);
            }
        }
      }
    });
  
    return slots;
  }
  

export function isWithinOperatingHours(from, to, workingFrom, workingTo) {
    const fromMin = convertTimeToMinutes(from)
    const toMin = convertTimeToMinutes(to)
    const workingFromMin = convertTimeToMinutes(workingFrom)
    const workingToMin = convertTimeToMinutes(workingTo)

    if ([fromMin, toMin, workingFromMin, workingToMin].some(time => time === undefined)) {
        throw new Error('Invalid time format')
    }

    if(workingToMin != workingFromMin && workingToMin == 0){
        workingToMin = 1440
        if(toMin == 0){
            toMin = 1440
        }
        return fromMin >= workingFromMin && (toMin <= workingToMin && toMin > workingFromMin)
    }

    if (workingToMin < workingFromMin) {
        return (fromMin >= workingFromMin && toMin <= 1440) || 
               (fromMin >= 0 && toMin <= workingToMin)
    }

    return fromMin >= workingFromMin && (toMin <= workingToMin && toMin > workingFromMin)
}

function convertTimeToMinutes(timeString) {
    const [hours, minutes] = timeString.split(':').map(Number)
    return hours * 60 + minutes
}


export function isSlotLargerThanMinCharge(diffInMinutes, minCharge){

    if(diffInMinutes < minCharge){
        return false
    }

    else return true
}

export function isSlotMatchesTheMinUnitRole(diffInMinutes , minUnit){

    if(diffInMinutes % minUnit == 0){
        return true
    }

    return false
}

export function isSlotLesserThanMaxCharge(diffInMinutes, maxCharge){

    if(diffInMinutes <= maxCharge){
        return true
    }

    return false
}

export function isReservationTimeAllowed(from, to, minCharge, maxCharge, minUnit){
    const fromDate = new Date(from)
    const toDate = new Date(to)
    const diffInMs = toDate.getTime() - fromDate.getTime();
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60));

    let result = {
        "value": false,
        "message": null
    }

    if(!isSlotLargerThanMinCharge(diffInMinutes, minCharge)){
        result.message = `لا يمكنك حجز مدة اقل من ${minCharge} دقيقة`
        return result
    }

    if(!isSlotMatchesTheMinUnitRole(diffInMinutes, minUnit)){
        result.message = `اقل وحدة للحجز هي ${minUnit} دقيقة`
        return result
    }

    if(!isSlotLesserThanMaxCharge(diffInMinutes, maxCharge)){
        result.message =  `لا يمكنك حجز اكثر من ${maxCharge} دقيقة`
        return result
    }

    result.value = true

    return result
}

export function checkIfSlotInThePast(currentDate, slotDate){
    const current = new Date(currentDate)
    const slot = new Date(slotDate)

    if(current >= slot ){
        return true
    }

    return false
}


export function isSlotCanStillBeChanged(currentDate, slotDate, min_duration){


    if(min_duration == 0){
        return false
    }

    if(min_duration == null){
        return true
    }


    const current = new Date(currentDate)
    const slot = new Date(slotDate)

    const diffMs = Math.abs(slot - current);
    
    // Convert milliseconds to hours
    // (1000 ms * 60 sec * 60 min = 3600000 ms per hour)
    const diffHours = diffMs / (1000 * 60 * 60);
    
    // Return hours with decimal points (fixed to 1 decimal place)
    const diff = Number(diffHours.toFixed(1));

    console.log(diff)
    console.log(min_duration)

    if(diff >= min_duration){
        return true
    }

    return false
}


export function getDayNameInArabic(dateStr) {
    // Parse the date string
    const [day, month, year] = dateStr.split('-').map(num => parseInt(num, 10));
    
    // Create a date object (month is 0-indexed in JavaScript)
    const date = new Date(year, month - 1, day);
    
    // Get the day of the week (0-6, where 0 is Sunday)
    const dayIndex = date.getDay();
    
    // Array of Arabic day names
    const arabicDays = [
      "الأحد",     // Sunday
      "الإثنين",   // Monday
      "الثلاثاء",  // Tuesday
      "الأربعاء",  // Wednesday
      "الخميس",    // Thursday
      "الجمعة",    // Friday
      "السبت"      // Saturday
    ];
    
    // Return the Arabic day name
    return arabicDays[dayIndex];
}

export function convertTo12HourFormatArabic(timeStr) {
    // Parse the hours and minutes
    const [hours, minutes] = timeStr.split(':').map(num => parseInt(num, 10));
    
    // Determine if it's AM or PM
    const period = hours >= 12 ? 'م' : 'ص';
    
    // Convert to 12-hour format
    let hours12 = hours % 12;
    
    // If hours is 0 (midnight), set it to 12
    if (hours12 === 0) {
      hours12 = 12;
    }
    
    // Format the minutes with leading zero if needed
    const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes;
    
    // Return the formatted time with Arabic period indicator
    return `${hours12}:${formattedMinutes} ${period}`;
}

function flipDate(dateStr){
    const [day, month, year] = dateStr.split("-")
    return `${year}-${month}-${day}`
}
