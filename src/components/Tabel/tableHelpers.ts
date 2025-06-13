import dayjs from "dayjs";

// Convert 24-hour format to Arabic AM/PM format
export const convertTo12HourFormat = (hour: number, minutes: number = 0): string => {
  const isPM = hour >= 12;
  const hour12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  const minutesStr = minutes === 0 ? '00' : minutes.toString();
  return `${hour12}:${minutesStr} ${isPM ? 'م' : 'ص'}`;
};

interface ClosedSlot {
  from: string;
  to: string;
  id: number;
  name: string;
  type: boolean;
  phone?: string;
  deposit? : boolean;
  status?: string;
  is_parent?: boolean 
}

interface TimeSlot {
  time24: string;
  time12: string;
  isHalfHour?: boolean;
}

function formatDateToLocal(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are 0-based
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");

  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
}

function removeDuplicateSlots(slots: ClosedSlot[]) {
  const exactDuplicates = new Set<string>();
  const fromMap = new Map<string, ClosedSlot>();
  const toMap = new Map<string, ClosedSlot>();
  const uniqueSlots: ClosedSlot[] = [];

  // Helper function to check if two slots overlap
  function slotsOverlap(slot1: ClosedSlot, slot2: ClosedSlot): boolean {
    const start1 = new Date(slot1.from).getTime();
    const end1 = new Date(slot1.to).getTime();
    const start2 = new Date(slot2.from).getTime();
    const end2 = new Date(slot2.to).getTime();
    
    // Check if slots overlap: slot1 starts before slot2 ends AND slot2 starts before slot1 ends
    return start1 < end2 && start2 < end1;
  }

  // Helper function to get slot duration
  function getSlotDuration(slot: ClosedSlot): number {
    return new Date(slot.to).getTime() - new Date(slot.from).getTime();
  }

  for (const slot of slots) {
    const exactKey = `${slot.from}-${slot.to}`;
    const difference = getSlotDuration(slot);
    let shouldAdd = true;

    // Check for exact duplicates (same from && to) - skip if already seen
    if (exactDuplicates.has(exactKey)) {
      continue;
    }
    exactDuplicates.add(exactKey);

    // Check for duplicate 'from' values
    if (fromMap.has(slot.from)) {
      const existingSlot = fromMap.get(slot.from)!;
      const existingDifference = getSlotDuration(existingSlot);
      
      if (difference > existingDifference) {
        // Remove the existing slot from uniqueSlots and maps
        const index = uniqueSlots.indexOf(existingSlot);
        if (index > -1) {
          uniqueSlots.splice(index, 1);
        }
        if (toMap.get(existingSlot.to) === existingSlot) {
          toMap.delete(existingSlot.to);
        }
        fromMap.set(slot.from, slot);
      } else {
        shouldAdd = false;
      }
    }

    // Check for duplicate 'to' values
    if (shouldAdd && toMap.has(slot.to)) {
      const existingSlot = toMap.get(slot.to)!;
      const existingDifference = getSlotDuration(existingSlot);
      
      if (difference > existingDifference) {
        // Remove the existing slot from uniqueSlots and maps
        const index = uniqueSlots.indexOf(existingSlot);
        if (index > -1) {
          uniqueSlots.splice(index, 1);
        }
        if (fromMap.get(existingSlot.from) === existingSlot) {
          fromMap.delete(existingSlot.from);
        }
        toMap.set(slot.to, slot);
      } else {
        shouldAdd = false;
      }
    }

    // Check for overlapping slots
    if (shouldAdd) {
      const overlappingSlots = uniqueSlots.filter(existingSlot => slotsOverlap(slot, existingSlot));
      
      if (overlappingSlots.length > 0) {
        // Find the slot with the maximum duration among overlapping slots
        const allOverlappingSlots = [...overlappingSlots, slot];
        const maxDurationSlot = allOverlappingSlots.reduce((max, current) => 
          getSlotDuration(current) > getSlotDuration(max) ? current : max
        );
        
        // Remove all overlapping slots from uniqueSlots and maps
        overlappingSlots.forEach(overlappingSlot => {
          const index = uniqueSlots.indexOf(overlappingSlot);
          if (index > -1) {
            uniqueSlots.splice(index, 1);
          }
          if (fromMap.get(overlappingSlot.from) === overlappingSlot) {
            fromMap.delete(overlappingSlot.from);
          }
          if (toMap.get(overlappingSlot.to) === overlappingSlot) {
            toMap.delete(overlappingSlot.to);
          }
        });
        
        // Add the slot with maximum duration
        if (maxDurationSlot === slot) {
          fromMap.set(slot.from, slot);
          toMap.set(slot.to, slot);
          uniqueSlots.push(slot);
        } else {
          // Re-add the existing slot with max duration
          fromMap.set(maxDurationSlot.from, maxDurationSlot);
          toMap.set(maxDurationSlot.to, maxDurationSlot);
          uniqueSlots.push(maxDurationSlot);
        }
      } else {
        // No overlaps, add the slot normally
        fromMap.set(slot.from, slot);
        toMap.set(slot.to, slot);
        uniqueSlots.push(slot);
      }
    }
  }

  return uniqueSlots;
}

function compareSlots(a: ClosedSlot, b: ClosedSlot): number {
  // Convert the date strings to timestamps (number of milliseconds)
  const timeA = new Date(a.from).getTime();
  const timeB = new Date(b.from).getTime();
  return timeA - timeB;
}

export const generateTimeSlotsNew = (
  from: number,
  to: number,
  closedSlotsList: ClosedSlot[],
  selectedDate: Date,
  isParent: boolean = false
): TimeSlot[] => {
  let slots: TimeSlot[] = [];


  const fromStr = decimalToTime(from)
  const toStr = decimalToTime(to)

  if(isParent){
    closedSlotsList = removeDuplicateSlots(closedSlotsList)
    console.log("clean slots", closedSlotsList)
  }
  const sortedClosedSlots = closedSlotsList.sort(compareSlots);


  console.log("sorteds slots", sortedClosedSlots)
  if(closedSlotsList.length <= 0){
    slots.push(...generateSlots(fromStr, toStr))
  }else{

      // check if there are overlaps

      // 1- overlab to start
      const firstSlotDate = new Date(sortedClosedSlots[0].from)

      const startDate = new Date(selectedDate);
      startDate.setHours(Math.floor(from), getMinutesFromDecimal(from), 0, 0);

      if(firstSlotDate < startDate){
        sortedClosedSlots[0].from = formatDateToLocal(startDate);
      }

      // 2- overlab to end
      const lastSlotDate = new Date(sortedClosedSlots[sortedClosedSlots.length - 1].to)

      const endDate = new Date(selectedDate);
      endDate.setHours(Math.floor(to), getMinutesFromDecimal(to), 0, 0);

      if(to <= from){
        endDate.setDate(endDate.getDate() + 1)
      }

      if(lastSlotDate > endDate){
        console.log(endDate)
        sortedClosedSlots[sortedClosedSlots.length - 1].to = formatDateToLocal(endDate);
      }


      const fromTime = new Date(sortedClosedSlots[0].from)
      const fromMinutes = fromTime.getMinutes()
      const fromHours = fromTime.getHours()
      console.log(`${fromHours}:${fromMinutes}`)
      if(`${fromHours}:${String(fromMinutes).padStart(2, '0')}` != fromStr){
        slots.push(...generateSlots(fromStr, `${fromHours}:${fromMinutes}`))
      }

      for(let i =0; i < closedSlotsList.length; i++){
          const fromTime = new Date(sortedClosedSlots[i].from)
          const fromMinutes = fromTime.getMinutes()
          const fromHours = fromTime.getHours()

          //const toTime = new Date(sortedClosedSlots[i].to)
          //const toMinutes = toTime.getMinutes()
          //const toHours = toTime.getHours()

          const [datePart, timePart] = sortedClosedSlots[i].to.split("T");
          const [year, month, day] = datePart.split("-").map(Number);
          const [hour, minute, second] = timePart.split(":").map(Number);
          const toMinutes = minute
          const toHours = hour

          //slots.push(...generateSlots(`${fromHours}:${fromMinutes}`, `${toHours}:${toMinutes}`))
          slots.push({
            time24: `${String(fromHours).padStart(2, '0')}:${String(fromMinutes).padStart(2, '0')}`,
            time12: convertTo12HourFormat(fromHours, fromMinutes)
          });

          if(i < sortedClosedSlots.length - 1){
            //const fromTime2 = new Date(sortedClosedSlots[i + 1].from)
            //const fromMinutes2 = fromTime2.getMinutes()
            //const fromHours2 = fromTime2.getHours()

            const [datePart, timePart] = sortedClosedSlots[i + 1].from.split("T");
            const [year, month, day] = datePart.split("-").map(Number);
            const [hour, minute, second] = timePart.split(":").map(Number);
            const fromMinutes2 = minute
            const fromHours2 = hour

            if(`${toHours}:${toMinutes}` != `${fromHours2}:${fromMinutes2}`){
              slots.push(...generateSlots(`${toHours}:${toMinutes}`, `${fromHours2}:${fromMinutes2}`))
            }
          }          
      }

      

      console.log("rawto", sortedClosedSlots[sortedClosedSlots.length -1].to)
      //const toTime = new Date(sortedClosedSlots[sortedClosedSlots.length -1].to + "Z")
      const raw = sortedClosedSlots[sortedClosedSlots.length -1].to

      const [datePart, timePart] = raw.split("T");
      const [year, month, day] = datePart.split("-").map(Number);
      const [hour, minute, second] = timePart.split(":").map(Number);
      const toMinutes = minute
      const toHours = hour
      
      console.log(`${String(toHours).padStart(2, '0')}:${String(toMinutes).padStart(2, '0')}`, toStr)
      if(`${toHours}:${String(toMinutes).padStart(2, '0')}` != toStr){
        slots.push(...generateSlots(`${toHours}:${toMinutes}`, toStr))
      }
  }

  console.log("generated_slots", slots)
  return slots
};
 

function generateSlots(start: string, end:string): TimeSlot[]{
  const startTime = timeToDecimal(start);
  const endTime = timeToDecimal(end)
  const slots: TimeSlot[] = [];
  console.log("start time", startTime)
  console.log("endTime", endTime)

  // Handle cases where the range crosses midnight
  if (endTime <= startTime) {
    // From the starting hour to midnight
    const slotsCount = Math.ceil(24 - startTime)

    let lastSlotGenerated = startTime

    for (let i =0; i < slotsCount; i++) {

      slots.push({
        time24: decimalToTime(lastSlotGenerated),
        time12: convertTo12HourFormat(Math.floor(lastSlotGenerated), getMinutesFromDecimal(lastSlotGenerated))
      });

      // incermntal
      if(i == 0){
        if((startTime - endTime ) % 1 === 0){
            lastSlotGenerated += 1
        }else{
          if(startTime % 1 === 0){
            lastSlotGenerated += 1
          }else{
            lastSlotGenerated += 0.5
          }
        }
      }else{
        lastSlotGenerated += 1
      }
    }
    
    // From midnight to the ending hour
    const slotsCount2 = Math.ceil(endTime - 0)

    let lastSlotGenerated2 = 0

    for (let i =0; i < slotsCount2; i++) {

      slots.push({
        time24: decimalToTime(lastSlotGenerated2),
        time12: convertTo12HourFormat(Math.floor(lastSlotGenerated2), getMinutesFromDecimal(lastSlotGenerated2))
      });

      // incermntal
      if(false){
        console.log("startTime", startTime, "endTime", endTime)
        if((startTime - endTime ) % 1 === 0){
            lastSlotGenerated2 += 1
        }else{
          if(startTime % 1 === 0){
            lastSlotGenerated2 += 1
          }else{
            lastSlotGenerated2 += 0.5
          }
        }
      }else{
        lastSlotGenerated2 += 1
      }
    }
  } else {
    // Same day range (doesn't cross midnight)
    const slotsCount = Math.ceil(endTime - startTime)

    let lastSlotGenerated = startTime

    for (let i = 0; i < slotsCount; i++) {
      slots.push({
        time24: decimalToTime(lastSlotGenerated),
        time12: convertTo12HourFormat(Math.floor(lastSlotGenerated), getMinutesFromDecimal(lastSlotGenerated))
      });      

      // incermntal
      if(i == 0){
        if((startTime - endTime ) % 1 === 0){
            lastSlotGenerated += 1
        }else{
          if(startTime % 1 === 0){
            lastSlotGenerated += 1
          }else{
            lastSlotGenerated += 0.5
          }
        }
      }else{
        lastSlotGenerated += 1
      }
    }
  }
  console.log("returned slots", slots)
  return slots
}

export function getMinutesFromDecimal(decimal: number) {
    let fractionalPart = decimal - Math.floor(decimal); // Get the decimal part
    let minutes = Math.round(fractionalPart * 60); // Convert to minutes
    return minutes;
}

function timeToDecimal(timeString: string) {
  const [hours, minutes] = timeString.split(':');
  return parseInt(hours, 10) + parseInt(minutes, 10) / 60;
}

export function decimalToTime(decimal: number) {
  let hours = Math.floor(decimal); // Get the whole number part as hours
  let minutes = Math.round((decimal - hours) * 60); // Convert the decimal part to minutes
  return `${hours}:${minutes.toString().padStart(2, '0')}`; // Ensure two-digit minutes
}

export const generateTimeSlots = (
  from: number,
  to: number,
  closedSlotsList: ClosedSlot[]
): TimeSlot[] => {
  const slots: TimeSlot[] = [];
  const processedHalfHours = new Set<string>();
  
  console.log("closed_slots", closedSlotsList)

  if (from == to){
    for (let hour = 0; hour <= 23; hour++) {
      slots.push({
        time24: `${hour}:00`,
        time12: convertTo12HourFormat(hour)
      });
    }
  }else

  // Handle cases where the range crosses midnight
  if (to <= from) {
    // From the starting hour to midnight
    for (let hour = from; hour <= 23; hour++) {
      slots.push({
        time24: `${hour}:00`,
        time12: convertTo12HourFormat(hour)
      });
    }
    
    // From midnight to the ending hour
    for (let hour = 0; hour <= to; hour++) {
      slots.push({
        time24: `${hour}:00`,
        time12: convertTo12HourFormat(hour)
      });
    }
  } else {
    // Same day range (doesn't cross midnight)
    for (let hour = from; hour <= to; hour++) {
      slots.push({
        time24: `${hour}:00`,
        time12: convertTo12HourFormat(hour)
      });
    }
  }
  
  // Now, add half-hour slots for bookings that end at half-hour marks
  closedSlotsList.forEach(slot => {
    const toTime = new Date(slot.to);
    const minutes = toTime.getMinutes();
    if (minutes === 30) {
      const hour = toTime.getHours();
      const halfHourSlot = `${hour}:30`;

      if (!processedHalfHours.has(halfHourSlot)) {
        processedHalfHours.add(halfHourSlot);
        const insertIndex = slots.findIndex(s => {
          const [slotHour] = s.time24.split(':').map(Number);
          return slotHour > hour || (slotHour === 0 && hour === 23);
        });

        if (insertIndex !== -1) {
          slots.splice(insertIndex, 0, {
            time24: halfHourSlot,
            time12: convertTo12HourFormat(hour, 30),
            isHalfHour: true
          });
        } else {
          slots.push({
            time24: halfHourSlot,
            time12: convertTo12HourFormat(hour, 30),
            isHalfHour: true
          });
        }
      }
    }
  });

  // Sort slots by time
  return slots.sort((a, b) => {
    const [hourA, minutesA] = a.time24.split(':').map(Number);
    const [hourB, minutesB] = b.time24.split(':').map(Number);

    const valueA = (hourA >= 0 && hourA <= to) ? hourA + 24 : hourA;
    const valueB = (hourB >= 0 && hourB <= to) ? hourB + 24 : hourB;

    if (valueA !== valueB) return valueA - valueB;
    return minutesA - minutesB;
  });
};

// Format date for API request (DD-MM-YYYY)
export const formatDateForApi = (date: Date): string => {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
};

// Format date and time for API request (YYYY-MM-DD HH:MM:SS)
export const formatCurrentDateForApi = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
};

// Check if a slot is closed
export const isSlotClosed = (timeSlot: string, closedSlots: ClosedSlot[], selectedDate: Date, workingTo: number, workingFrom: number): ClosedSlot | undefined => {
  const [hourStr, minutesStr = '0'] = timeSlot.split(':');
  const hour = parseInt(hourStr);
  const minutes = parseInt(minutesStr);


  const slotDate = new Date(selectedDate);
  
  
  // check if its span midnight
  if(workingTo <= workingFrom){
    if (hour >= 0 && hour < workingTo) {
      slotDate.setDate(slotDate.getDate() + 1);
    }
  }

  slotDate.setHours(hour, minutes, 0, 0);

  
  return closedSlots.find(slot => {
    const fromTime = new Date(slot.from);
    const toTime = new Date(slot.to);
    return slotDate >= fromTime && slotDate < toTime;
  });
};
