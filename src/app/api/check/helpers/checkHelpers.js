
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
    return new Date(year, month - 1, day)
}

export function convertInputsToSupabaseDate(day, from, to) {
    const [dayPart, monthPart, yearPart] = day.split('-')
    const formattedFromDate = `${yearPart}-${monthPart}-${dayPart}`
    let formattedToDate = `${yearPart}-${monthPart}-${dayPart}`

    if(convertTimeToMinutes(from) > convertTimeToMinutes(to)) {
        const dateObject = new Date(formattedToDate)
        dateObject.setDate(dateObject.getDate() + 1)
        formattedToDate = dateObject.toISOString().slice(0, 10)
    }

    return {
        fromTimestamp: `${formattedFromDate} ${from}:00`,
        toTimestamp: `${formattedToDate} ${to}:00`
    }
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
        if(convertTimeToMinutes(slot.to) < convertTimeToMinutes(slot.from) && 
           (slot.day == dayNum || slot.day == dayNum - 1)) {
            if(slot.day == dayNum - 1) {
                const prevDate = new Date(dayDate)
                prevDate.setDate(prevDate.getDate() - 1)
                slot.from = convertToISOTime(slot.from, prevDate)
                slot.to = convertToISOTime(slot.to, dayDate)
                slots.push(slot)
            } else {
                const nextDate = new Date(dayDate)
                slot.from = convertToISOTime(slot.from, dayDate)
                nextDate.setDate(nextDate.getDate() + 1)
                slot.to = convertToISOTime(slot.to, nextDate)
                slots.push(slot)
            }
        } else if(slot.day == dayNum) {
            slot.from = convertToISOTime(slot.from, dayDate)
            slot.to = convertToISOTime(slot.to, dayDate)
            slots.push(slot)
        }
    })
    
    return slots
}

export function mergeStaticAndDynamicSlotsForWorkingDayCustom(
    day,
    dynamicSlots,
    staticSlotsData,
    dayStart, // e.g. "12:00"
    dayEnd    // e.g. "04:00"
  ) {
    // Start with a copy of your dynamic slots.
    const slots = [...dynamicSlots];
    const dayDate = dateStringtoObject(day);
    const dayNum = dayDate.getDay();
  
    // Convert the custom boundaries to minutes.
    const customStartMinutes = convertTimeToMinutes(dayStart);
    const customEndMinutes = convertTimeToMinutes(dayEnd);
    // If the end time is less than or equal to the start time,
    // assume the working day crosses midnight.
    const spansMidnight = customEndMinutes <= customStartMinutes;
  
    // Loop over every static slot.
    staticSlotsData.forEach(originalSlot => {
      // It’s a good idea to work on a copy so that if the same
      // slot appears in more than one branch it won’t be modified twice.
      const slot = { ...originalSlot };
      const slotFromMinutes = convertTimeToMinutes(slot.from);
      const slotToMinutes = convertTimeToMinutes(slot.to);
      // Determine whether the static slot itself crosses midnight.
      const slotCrosses = slotToMinutes < slotFromMinutes;
  
      if (spansMidnight) {
        // ===== Working day runs from dayDate@dayStart to next day@dayEnd =====
        // ─────────────────────────────────────────────────────────────
        // CASE 1: Static slots defined on the current day.
        if (slot.day === dayNum) {
          if (!slotCrosses) {
            // For a “normal” (non-crossing) slot on the current day,
            // include it only if it starts at or after the custom start.
            if (slotFromMinutes >= customStartMinutes) {
              slot.from = convertToISOTime(slot.from, dayDate);
              slot.to = convertToISOTime(slot.to, dayDate);
              slots.push(slot);
            }
          } else {
            // For a slot defined on the current day that itself spans midnight,
            // we adjust so that “from” is on the current day and “to” is on the next.
            if (slotFromMinutes >= customStartMinutes) {
              slot.from = convertToISOTime(slot.from, dayDate);
              const nextDate = new Date(dayDate);
              nextDate.setDate(nextDate.getDate() + 1);
              slot.to = convertToISOTime(slot.to, nextDate);
              slots.push(slot);
            }
          }
        }
  
        // ─────────────────────────────────────────────────────────────
        // CASE 2: Static slots defined on the next day.
        // For the working day’s early morning segment (up until dayEnd),
        // include only slots from the next day that start before dayEnd.
        if (slot.day === (dayNum + 1) % 7 && !slotCrosses) {
          if (slotFromMinutes < customEndMinutes) {
            const nextDate = new Date(dayDate);
            nextDate.setDate(nextDate.getDate() + 1);
            slot.from = convertToISOTime(slot.from, nextDate);
            slot.to = convertToISOTime(slot.to, nextDate);
            slots.push(slot);
          }
        }
  
        // ─────────────────────────────────────────────────────────────
        // CASE 3: Static slots defined on the previous day that cross midnight.
        // Sometimes a slot defined on (dayNum-1) runs into the current day.
        // In that case we include it only if its “to” time falls before dayEnd.
        const prevDayNum = (dayNum + 6) % 7;
        if (slot.day === prevDayNum && slotCrosses) {
          if (slotToMinutes < customEndMinutes) {
            const prevDate = new Date(dayDate);
            prevDate.setDate(prevDate.getDate() - 1);
            slot.from = convertToISOTime(slot.from, prevDate);
            slot.to = convertToISOTime(slot.to, dayDate);
            slots.push(slot);
          }
        }
      } else {
        // ===== Working day is contained in one calendar day =====
        // In that case, include only slots defined on dayDate
        // whose times lie between dayStart and dayEnd.
        if (!slotCrosses && slot.day === dayNum) {
          if (slotFromMinutes >= customStartMinutes && slotToMinutes <= customEndMinutes) {
            slot.from = convertToISOTime(slot.from, dayDate);
            slot.to = convertToISOTime(slot.to, dayDate);
            slots.push(slot);
          }
        }
        // (If a slot crosses midnight but the working day does not,
        // you might choose to ignore it or handle it differently.)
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

    if (workingToMin < workingFromMin) {
        return (fromMin >= workingFromMin && toMin <= 1440) || 
               (fromMin >= 0 && toMin <= workingToMin)
    }

    return fromMin >= workingFromMin && toMin <= workingToMin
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