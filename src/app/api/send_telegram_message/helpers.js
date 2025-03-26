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
      // Get closed slots and time slots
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
      
      // Calculate dimensions
      const rowHeight = 50;
      const headerHeight = 150;
      const width = 800;
      const height = headerHeight + (timeSlots.length * rowHeight) + 50;
      
      // Generate SVG
      const headerDate = new Date(selectedDate).toLocaleDateString('ar-EG', { 
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
      });
      
      // Start SVG content
      let svgContent = `
      <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Arabic:wght@400;700&amp;display=swap');
          
          text {
            font-family: 'Noto Sans Arabic', Arial, sans-serif;
          }
          .header-text {
            font-size: 24px;
            font-weight: bold;
            fill: #2d3748;
            text-anchor: middle;
          }
          .column-header {
            font-size: 16px;
            font-weight: bold;
            fill: #4b5563;
          }
          .time-header {
            font-size: 16px;
            font-weight: bold;
            fill: #4b5563;
            text-anchor: middle;
          }
          .cell-text {
            font-size: 16px;
            fill: #374151;
          }
          .time-text {
            font-size: 16px;
            fill: #374151;
            text-anchor: middle;
          }
          .next-day {
            font-size: 14px;
            font-weight: bold;
            fill: #f59e0b;
            text-anchor: middle;
          }
          .status-available {
            font-size: 14px;
            font-weight: bold;
            fill: #065f46;
            text-anchor: middle;
          }
          .status-booked {
            font-size: 14px;
            font-weight: bold;
            fill: #991b1b;
            text-anchor: middle;
          }
        </style>
        
        <!-- White background -->
        <rect width="${width}" height="${height}" fill="white" />
        
        <!-- Header background -->
        <rect x="50" y="50" width="700" height="70" fill="#f8fafc" stroke="#e2e8f0" />
        
        <!-- Header text (centered) -->
        <text x="400" y="95" class="header-text" direction="rtl" xml:lang="ar">جدول الحجوزات ليوم ${headerDate}</text>
        
        <!-- Table header -->
        <rect x="50" y="150" width="700" height="50" fill="#f8fafc" stroke="#e2e8f0" />
        
        <!-- Column headers -->
        <text x="175" y="180" class="column-header" text-anchor="middle" direction="rtl" xml:lang="ar">محجوز بواسطة</text>
        <text x="425" y="180" class="column-header" text-anchor="middle" direction="rtl" xml:lang="ar">الحالة</text>
        <text x="650" y="180" class="time-header" direction="rtl" xml:lang="ar">الوقت</text>
        
        <!-- Column dividers -->
        <line x1="300" y1="150" x2="300" y2="${height - 50}" stroke="#e2e8f0" />
        <line x1="550" y1="150" x2="550" y2="${height - 50}" stroke="#e2e8f0" />
      `;
      
      // Generate rows
      let rowY = 150;
      timeSlots.forEach((slot, index) => {
        rowY += 50;
        const closedSlot = isSlotClosed(slot.time24, closedSlots, selectedDate, workingTo, workingFrom);
        const [hourStr] = slot.time24.split(':');
        const hour = parseInt(hourStr);
        let isNextDay = hour >= 0 && hour < workingTo;
  
        if (workingTo > workingFrom) {
          isNextDay = false;
        }
        
        // Row background color
        let bgColor = '#ffffff';
        if (closedSlot) {
          bgColor = '#fef2f2';
        } else if (slot.isHalfHour) {
          bgColor = '#f9fafb';
        }
        
        // Add row
        svgContent += `
          <!-- Row background -->
          <rect x="50" y="${rowY}" width="700" height="50" fill="${bgColor}" stroke="#e2e8f0" />
          
          <!-- Time column (fixed position) -->
          <text x="650" y="${rowY + 30}" class="time-text" direction="rtl" xml:lang="ar">${slot.time12}</text>
          ${isNextDay ? `<text x="650" y="${rowY + 50}" class="next-day" direction="rtl" xml:lang="ar">(اليوم التالي)</text>` : ''}
          
          <!-- Status column -->
          ${closedSlot 
            ? `<rect x="375" y="${rowY + 10}" width="70" height="30" rx="15" fill="#fee2e2" />
               <text x="410" y="${rowY + 30}" class="status-booked" direction="rtl" xml:lang="ar">محجوز</text>`
            : `<rect x="375" y="${rowY + 10}" width="70" height="30" rx="15" fill="#d1fae5" />
               <text x="410" y="${rowY + 30}" class="status-available" direction="rtl" xml:lang="ar">متاح</text>`
          }
          
          <!-- Booked by column -->
          <text x="175" y="${rowY + 30}" class="cell-text" text-anchor="middle" direction="rtl" xml:lang="ar">${closedSlot ? closedSlot.name : '-'}</text>
        `;
      });
      
      // Close SVG
      svgContent += `</svg>`;
      
      // Convert SVG to image
      const svgBuffer = Buffer.from(svgContent);
      
      // Use sharp to convert SVG to JPEG
      const sharp = require('sharp');
      const image = await sharp(svgBuffer)
        .jpeg({ quality: 90 })
        .toBuffer();
      
      return image;
      
    } catch (error) {
      console.error('Error creating table image:', error);
      throw error;
    }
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