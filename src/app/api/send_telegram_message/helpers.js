import { supabase } from '@/lib/supabase'
import {generateTimeSlotsNew, formatCurrentDateForApi, isSlotClosed, formatDateForApi, getMinutesFromDecimal} from '../../../components/Tabel/tableHelpers'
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
    const workingTo = extractHour(fieldData.working_to);
    const workingFrom = extractHour(fieldData.working_from);
    let selectedDate = formatDateTime(message.from).date;

    const startDate = new Date(selectedDate)
    startDate.setHours(Math.floor(workingFrom), getMinutesFromDecimal(workingFrom), 0, 0);
    const slotDate = new Date(message.from)
    // if the slot starts before working_from and in the same day
    const isSlotBefore = slotDate < startDate

    if(isSlotBefore){
      startDate.setDate(startDate.getDate() -1)
      console.log("date", startDate)
      selectedDate = startDate.toISOString().split('T')[0]
      console.log("selected_date", selectedDate)
    }

    try {
      // Get closed slots and time slots
      
      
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
      
      // Generate image using canvas directly
      const { createCanvas, registerFont } = require('canvas');
      
      // Register a font that supports Arabic
      // Make sure to place this font file in your project
      const path = require('path');
      registerFont(path.join(process.cwd(), 'public', 'NotoSansArabic-Regular.ttf'), { family: 'NotoSansArabic' });
      
      const canvas = createCanvas(width, height);
      const ctx = canvas.getContext('2d');
      
      // White background
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, width, height);
      
      // Header background
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#e2e8f0';
      ctx.fillRect(50, 50, 700, 70);
      ctx.strokeRect(50, 50, 700, 70);
      
      // Header text
      const headerDate = new Date(selectedDate).toLocaleDateString('ar-EG', { 
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
      });
      ctx.font = 'bold 24px NotoSansArabic';
      ctx.fillStyle = '#2d3748';
      ctx.textAlign = 'center';
      ctx.fillText(`جدول الحجوزات ليوم ${headerDate}`, 400, 95);
      
      // Table header
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(50, 150, 700, 50);
      ctx.strokeRect(50, 150, 700, 50);
      
      // Column headers
      ctx.font = 'bold 16px NotoSansArabic';
      ctx.fillStyle = '#4b5563';
      ctx.textAlign = 'center';
      ctx.fillText('محجوز بواسطة', 175, 180);
      ctx.fillText('الحالة', 425, 180);
      ctx.fillText('الوقت', 650, 180);
      
      // Column dividers
      ctx.beginPath();
      ctx.moveTo(300, 150);
      ctx.lineTo(300, height - 50);
      ctx.stroke();
      
      ctx.beginPath();
      ctx.moveTo(550, 150);
      ctx.lineTo(550, height - 50);
      ctx.stroke();
      
      // Generate rows
      let rowY = 150;
      
      timeSlots.forEach((slot) => {
        rowY += 50;
        const closedSlot = isSlotClosed(slot.time24, closedSlots, selectedDate, workingTo, workingFrom);
        const [hourStr] = slot.time24.split(':');
        const hour = parseInt(hourStr);
        let isNextDay = hour >= 0 && hour < workingTo;
  
        if (workingTo > workingFrom) {
          isNextDay = false;
        }
        
        // Row background
        ctx.fillStyle = closedSlot ? '#fef2f2' : 
                      (slot.isHalfHour ? '#f9fafb' : '#ffffff');
        ctx.fillRect(50, rowY, 700, 50);
        ctx.strokeRect(50, rowY, 700, 50);
        
        // Time column
        ctx.font = '16px NotoSansArabic';
        ctx.fillStyle = '#374151';
        ctx.textAlign = 'center';
        ctx.fillText(slot.time12, 650, rowY + 30);
        
        if (isNextDay) {
          ctx.font = 'bold 14px NotoSansArabic';
          ctx.fillStyle = '#f59e0b';
          ctx.fillText('(اليوم التالي)', 650, rowY + 50);
        }
        
        // Status column
        if (closedSlot) {
          ctx.fillStyle = '#fee2e2';
          roundRect(ctx, 375, rowY + 10, 70, 30, 15, true);
          ctx.font = 'bold 14px NotoSansArabic';
          ctx.fillStyle = '#991b1b';
          ctx.fillText('محجوز', 410, rowY + 30);
        } else {
          ctx.fillStyle = '#d1fae5';
          roundRect(ctx, 375, rowY + 10, 70, 30, 15, true);
          ctx.font = 'bold 14px NotoSansArabic';
          ctx.fillStyle = '#065f46';
          ctx.fillText('متاح', 410, rowY + 30);
        }
        
        // Booked by column
        ctx.font = '16px NotoSansArabic';
        ctx.fillStyle = '#374151';
        ctx.fillText(closedSlot ? closedSlot.name : '-', 175, rowY + 30);
      });
      
      // Helper function for rounded rectangles
      function roundRect(ctx, x, y, width, height, radius, fill) {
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
        if (fill) ctx.fill();
      }
      
      // Use canvas to create a buffer
      const buffer = canvas.toBuffer('image/jpeg', { quality: 0.9 });
      return buffer;
      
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