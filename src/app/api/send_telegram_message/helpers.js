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
      
      // Start SVG content with embedded font
      let svgContent = `
      <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <style>
            @font-face {
              font-family: 'Amiri';
              font-style: normal;
              font-weight: 400;
              src: url(data:application/font-woff2;charset=utf-8;base64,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) format('woff2');
            }
            text {
              font-family: 'Amiri', Arial, sans-serif;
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
        </defs>
        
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