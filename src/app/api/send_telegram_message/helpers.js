import { supabase } from '@/lib/supabase'
import {generateTimeSlotsNew, formatCurrentDateForApi, isSlotClosed, formatDateForApi} from '../../../components/Tabel/tableHelpers'
import nodeHtmlToImage from 'node-html-to-image';
import axios from 'axios';
import { createCanvas, registerFont, loadImage } from 'canvas';
import path from 'path';
import fs from 'fs';


export function create_message(message, fieldData){
    console.log("messasge", message)
    let created_message = ""
    if(message.action == "add"){
        created_message = `
        🆕 حجز جديد

        👤 ${message.name}
        🗓️ يوم ${formatDateTime(message.from).dayName} ${formatDateTime(message.from).date}
        ⏰ ${formatDateTime(message.from).time} ${formatDateTime(message.from).period} ⬅️ ${formatDateTime(message.to).time} ${formatDateTime(message.to).period}
        🏟️ ${fieldData.name}

        `;
    }else if(message.action == "edit"){
        created_message = `
        ✏️ تعديل حجز

        👤 ${message.name}
        🗓️ يوم ${formatDateTime(message.from).dayName} ${formatDateTime(message.from).date}
        ⏰ ${formatDateTime(message.from).time} ${formatDateTime(message.from).period} ⬅️ ${formatDateTime(message.to).time} ${formatDateTime(message.to).period}
        🏟️ ${fieldData.name} 
        `;
    }else if (message.action == "cancel"){
        created_message = `
        ❌ إلغاء حجز

        👤 ${message.name}
        🗓️ يوم ${formatDateTime(message.from).dayName} ${formatDateTime(message.from).date}
        ⏰ ${formatDateTime(message.from).time} ${formatDateTime(message.from).period} ⬅️ ${formatDateTime(message.to).time} ${formatDateTime(message.to).period}
        🏟️ ${fieldData.name} 
        `;
    }
    return created_message

}

export async function createTableImg(fieldData, message) {
  const selectedDate = formatDateTime(message.from).date;
  
  try {
    // Load custom font for Arabic text
    try {
      // Check for local development vs Vercel environment
      const fontPath = process.env.NODE_ENV === 'production'
        ? '/tmp/NotoSansArabic-Regular.ttf' // Vercel tmp directory
        : path.join(process.cwd(), 'public', 'fonts', 'NotoSansArabic-Regular.ttf');
        
      // For Vercel: Download font to /tmp if it doesn't exist
      if (process.env.NODE_ENV === 'production' && !fs.existsSync(fontPath)) {
        const fontUrl = 'https://fonts.gstatic.com/s/notosansarabic/v18/nwpxtLGrOAZMl5nJ_wfgRg3DrWFZWsnVBJ_sS6tlqHHFlhQ5l3sQWIHPqzCfyG2vu3CBFQe9XYc.ttf';
        const fontResponse = await axios.get(fontUrl, { responseType: 'arraybuffer' });
        fs.writeFileSync(fontPath, Buffer.from(fontResponse.data));
      }
      
      registerFont(fontPath, { family: 'NotoSansArabic' });
      console.log('Successfully registered Arabic font');
    } catch (e) {
      console.error('Error loading font:', e);
    }
    
    // Rest of your code remains the same
    const workingTo = extractHour(fieldData.working_to);
    const workingFrom = extractHour(fieldData.working_from);
    
    let closedSlots = [];
    let timeSlots = [];
    
    try {
      const response = await axios.post(`${process.env.NEXT_PUBLIC_SITE_URL}/api/closed_slots`, {
        date: formatDateForApi(new Date(selectedDate)),
        fieldId: fieldData.id,
        currentDate: formatCurrentDateForApi(new Date())
      });
      closedSlots = response.data.message;
      timeSlots = generateTimeSlotsNew(workingFrom, workingTo, closedSlots, selectedDate);
    } catch (err) {
      console.error('Error fetching closed slots:', err);
    }
    
    // Determine canvas height based on number of slots
    const rowHeight = 50;
    const headerHeight = 150; // Space for title + column headers
    const footerSpace = 50;
    const totalHeight = headerHeight + (timeSlots.length * rowHeight) + footerSpace;
    
    // Create canvas with dynamic height
    const canvas = createCanvas(800, totalHeight);
    const ctx = canvas.getContext('2d');
    
    // Set white background
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, 800, totalHeight);
    
    // Draw header
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(50, 50, 700, 70);
    ctx.strokeStyle = '#e2e8f0';
    ctx.strokeRect(50, 50, 700, 70);
    
    // Set the font to the registered Arabic font
    ctx.fillStyle = '#2d3748';
    ctx.font = 'bold 24px NotoSansArabic, Arial';
    ctx.textAlign = 'right';
    
    // Use special handling for Arabic text (to ensure proper rendering)
    const headerDate = new Date(selectedDate).toLocaleDateString('ar-EG', { 
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
    });
    
    ctx.fillText(
      `جدول الحجوزات ليوم ${headerDate}`, 
      700, 
      95
    );
    
    // Define column boundaries for consistent positioning
    const columnBoundaries = [50, 300, 550, 750]; // Left, Middle Left, Middle Right, Right
    const rightMargin = 20; // Right margin for text within columns
    
    // Calculate column centers and positions
    const columnCenters = [
      (columnBoundaries[0] + columnBoundaries[1]) / 2, // Booked by - center
      (columnBoundaries[1] + columnBoundaries[2]) / 2, // Status - center
    ];
    const timeColumnRight = columnBoundaries[3] - rightMargin; // Time - right edge with margin
    
    // Draw table header
    const headerY = 150;
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(50, headerY, 700, 50);
    ctx.strokeStyle = '#e2e8f0';
    ctx.strokeRect(50, headerY, 700, 50);
    
    // Draw header columns
    ctx.fillStyle = '#4b5563';
    ctx.font = 'bold 16px NotoSansArabic, Arial';
    
    // Draw column headers with appropriate alignment
    ctx.textAlign = 'center';
    ctx.fillText('محجوز بواسطة', columnCenters[0], headerY + 30); // Centered
    ctx.fillText('الحالة', columnCenters[1], headerY + 30); // Centered
    
    ctx.textAlign = 'right';
    ctx.fillText('الوقت', timeColumnRight, headerY + 30); // Right aligned with margin
    
    // Draw table rows
    let rowY = headerY + 50;
    timeSlots.forEach((slot, index) => {
      const closedSlot = isSlotClosed(slot.time24, closedSlots, selectedDate, workingTo, workingFrom);
      const [hourStr] = slot.time24.split(':');
      const hour = parseInt(hourStr);
      let isNextDay = hour >= 0 && hour < workingTo;

      if (workingTo > workingFrom) {
        isNextDay = false;
      }
      
      // Row background
      if (closedSlot) {
        ctx.fillStyle = '#fef2f2';  // Light red for closed slots
      } else if (slot.isHalfHour) {
        ctx.fillStyle = '#f9fafb';  // Light gray for half-hour slots
      } else {
        ctx.fillStyle = '#ffffff';  // White for available slots
      }
      
      ctx.fillRect(50, rowY, 700, 50);
      ctx.strokeStyle = '#e2e8f0';
      ctx.strokeRect(50, rowY, 700, 50);
      
      // 1. Draw time (right column) - right aligned with margin
      ctx.fillStyle = '#374151';
      ctx.font = '16px NotoSansArabic, Arial';
      ctx.textAlign = 'right';
      
      // Get time text to calculate width for positioning
      const timeText = `${slot.time12}`;
      
      // Make "next day" text more prominent
      if (isNextDay) {
        // Draw the time
        ctx.fillText(timeText, timeColumnRight, rowY + 30);
        
        // Draw "next day" indicator directly below the time
        ctx.fillStyle = '#f59e0b'; // amber color
        ctx.font = 'bold 14px NotoSansArabic, Arial';
        ctx.fillText('(اليوم التالي)', timeColumnRight, rowY + 50);
      } else {
        ctx.fillText(timeText, timeColumnRight, rowY + 30);
      }
      
      // 2. Draw status (middle column) - centered
      const statusWidth = 70;
      const statusHeight = 30;
      const radius = 15;
      
      if (closedSlot) {
        ctx.fillStyle = '#fee2e2';  // Red background
        drawRoundedRect(ctx, columnCenters[1] - statusWidth/2, rowY + 10, statusWidth, statusHeight, radius);
        
        ctx.fillStyle = '#991b1b';  // Red text
        ctx.font = 'bold 14px NotoSansArabic, Arial';
        ctx.textAlign = 'center';
        ctx.fillText('محجوز', columnCenters[1], rowY + 30);
      } else {
        ctx.fillStyle = '#d1fae5';  // Green background
        drawRoundedRect(ctx, columnCenters[1] - statusWidth/2, rowY + 10, statusWidth, statusHeight, radius);
        
        ctx.fillStyle = '#065f46';  // Green text
        ctx.font = 'bold 14px NotoSansArabic, Arial';
        ctx.textAlign = 'center';
        ctx.fillText('متاح', columnCenters[1], rowY + 30);
      }
      
      // 3. Draw booked by (left column) - centered
      ctx.fillStyle = '#374151';
      ctx.font = '16px NotoSansArabic, Arial';
      ctx.textAlign = 'center';
      ctx.fillText(
        closedSlot ? closedSlot.name : '-', 
        columnCenters[0],
        rowY + 30
      );
      
      rowY += 50;
    });
    
    // Add vertical grid lines to separate columns
    ctx.strokeStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(columnBoundaries[1], headerY);
    ctx.lineTo(columnBoundaries[1], rowY);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(columnBoundaries[2], headerY);
    ctx.lineTo(columnBoundaries[2], rowY);
    ctx.stroke();
    
    // Convert canvas to buffer and return
    return canvas.toBuffer('image/jpeg', { quality: 0.95 });
    
  } catch (error) {
    console.error('Error creating table image:', error);
    throw error;
  }
}

// Helper function to draw rounded rectangles
function drawRoundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
  ctx.fill();
}
    

export async function createHTMLTable(fieldData, selectedDate){
    let closedSlots = []
    let timeSlots = []
    const workingTo = extractHour(fieldData.working_to)
    const workingFrom = extractHour(fieldData.working_from)

    
    // Function to refresh the closed slots
    try {
        const response = await axios.post(`${process.env.NEXT_PUBLIC_SITE_URL}/api/closed_slots`, {
          date: formatDateForApi(new Date(selectedDate)),
          fieldId: fieldData.id,
          currentDate: formatCurrentDateForApi(new Date())
        });
        const fetchedSlots = response.data.message;
        closedSlots = fetchedSlots;
        const generatedTimeSlots = generateTimeSlotsNew(workingFrom, workingTo, fetchedSlots, selectedDate);
        timeSlots = generatedTimeSlots;
      } catch (err) {
        console.error('Error fetching closed slots:', err);
      } finally {
      }

    // Build the table rows as plain HTML string
    let tableRows = '';
    timeSlots.forEach((slot, index) => {
        const closedSlot = isSlotClosed(slot.time24, closedSlots, selectedDate, workingTo, workingFrom);
        const [hourStr] = slot.time24.split(':');
        const hour = parseInt(hourStr);
        let isNextDay = hour >= 0 && hour < workingTo;

        if (workingTo > workingFrom){
            isNextDay = false
        }

        const rowClass = closedSlot ? 'bg-red-50' : (slot.isHalfHour ? 'bg-gray-50' : '');
        const statusClass = closedSlot ? 
            'inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800' :
            'inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800';
        const statusText = closedSlot ? 'محجوز' : 'متاح';
        const bookedBy = closedSlot ? closedSlot.name : '-';
        
        tableRows += `
            <tr class="${rowClass}">
                <td class="px-6 py-4 text-right">
                    <span class="text-gray-700">
                        ${slot.time12} ${isNextDay ? '(اليوم التالي)' : ''}
                    </span>
                </td>
                <td class="px-6 py-4 text-right">
                    <span class="${statusClass}">
                        ${statusText}
                    </span>
                </td>
                <td class="px-6 py-4 text-right text-gray-700">
                    ${bookedBy}
                </td>
            </tr>
        `;
    });

    const html = `
    <div class="rtl font-arabic p-md-6" dir="rtl">
      <div class="bg-white rounded-lg shadow-lg p-md-6">
        <div class="flex justify-between items-center p-4">
          <h2 class="text-2xl font-bold text-gray-800">
            جدول الحجوزات ليوم ${new Date(selectedDate).toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </h2>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full border-collapse">
            <thead>
              <tr class="bg-gray-50">
                <th class="px-6 py-4 text-right text-sm font-semibold text-gray-600">الوقت</th>
                <th class="px-6 py-4 text-right text-sm font-semibold text-gray-600">الحالة</th>
                <th class="px-6 py-4 text-right text-sm font-semibold text-gray-600">محجوز بواسطة</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-200">
              ${tableRows}
            </tbody>
          </table>
        </div>
      </div>
    </div>
    `;

    console.log(html);
    return html;
}



function formatDateTime(dateTimeString) {
    const daysInArabic = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
    const amPmArabic = { AM: "صباحًا", PM: "مساءً" };

    // Ensure dateTimeString is a string
    dateTimeString = String(dateTimeString);
    
    // Handle both formats (with space or with 'T')
    let date;
    if (dateTimeString.includes('T')) {
        // Format is already "2025-03-27T19:00:00"
        date = new Date(dateTimeString);
    } else {
        // Format is "2025-03-27 19:00:00"
        const [datePart, timePart] = dateTimeString.split(' ');
        date = new Date(`${datePart}T${timePart}`);
    }

    // Check if date is valid
    if (isNaN(date.getTime())) {
        return { error: "Invalid date" };
    }

    // Extract components
    const fullDate = date.toISOString().split("T")[0]; // Get YYYY-MM-DD format
    const dayName = daysInArabic[date.getDay()];
    let hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, "0");

    // Convert to 12-hour format
    const period = hours >= 12 ? amPmArabic.PM : amPmArabic.AM;
    hours = hours % 12 || 12;

    return {
        date: fullDate,
        dayName: dayName,
        time: `${hours}:${minutes}`,
        period: period
    };
}
export async function fetchFieldData(fieldId){
    const {data, error} = await supabase.from("Fields").select("*").eq("id", fieldId)

    if(error){
        console.log(error)
        return false
    }

    return data[0]
}

function extractHour(timeString) {
    // Split the time string at the colon and take the first part
    const hourString = timeString?.split(':')[0];
    
    // Convert the hour string to a number
    return parseInt(hourString || "0", 10);
}