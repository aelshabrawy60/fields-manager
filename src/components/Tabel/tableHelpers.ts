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
}

interface TimeSlot {
  time24: string;
  time12: string;
  isHalfHour?: boolean;
}

export const generateTimeSlots = (
  from: number,
  to: number,
  closedSlotsList: ClosedSlot[]
): TimeSlot[] => {
  const slots: TimeSlot[] = [];
  const processedHalfHours = new Set<string>();
  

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
export const isSlotClosed = (timeSlot: string, closedSlots: ClosedSlot[], selectedDate: Date): ClosedSlot | undefined => {
  const [hourStr, minutesStr = '0'] = timeSlot.split(':');
  const hour = parseInt(hourStr);
  const minutes = parseInt(minutesStr);

  const slotDate = new Date(selectedDate);
  slotDate.setHours(hour, minutes, 0, 0);
  if (hour >= 0 && hour <= 4) {
    slotDate.setDate(slotDate.getDate() + 1);
  }

  return closedSlots.find(slot => {
    const fromTime = new Date(slot.from);
    const toTime = new Date(slot.to);
    return slotDate >= fromTime && slotDate < toTime;
  });
};
