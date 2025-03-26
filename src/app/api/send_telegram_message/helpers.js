import { supabase } from '@/lib/supabase'
import {generateTimeSlotsNew, formatCurrentDateForApi, isSlotClosed, formatDateForApi} from '../../../components/Tabel/tableHelpers'
import nodeHtmlToImage from 'node-html-to-image';
import axios from 'axios';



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
    const selectedDate = formatDateTime(message.from).date

    console.log("selceted_data", selectedDate)
    try {
      // Generate the HTML table
      const tableHtml = await createHTMLTable(fieldData, selectedDate);
      
      // Add necessary styling for proper rendering
      const fullHtml = `
        <html>
          <head>
            <style>
              body {
                font-family: 'Arial', sans-serif;
                direction: rtl;
                width: 800px;
                margin: 0;
                padding: 0;
              }
              .rtl {
                direction: rtl;
                text-align: right;
              }
              .flex {
                display: flex;
              }
              .justify-between {
                justify-content: space-between;
              }
              .items-center {
                align-items: center;
              }
              .p-4 {
                padding: 16px;
              }
              .text-2xl {
                font-size: 24px;
              }
              .font-bold {
                font-weight: bold;
              }
              .text-gray-800 {
                color: #2d3748;
              }
              .bg-white {
                background-color: white;
              }
              .rounded-lg {
                border-radius: 8px;
              }
              .shadow-lg {
                box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
              }
              .overflow-x-auto {
                overflow-x: auto;
              }
              table {
                width: 100%;
                border-collapse: collapse;
              }
              th, td {
                padding: 12px 24px;
                text-align: right;
                border-bottom: 1px solid #e2e8f0;
              }
              th {
                background-color: #f8fafc;
                font-weight: bold;
                color: #4b5563;
              }
              .text-sm {
                font-size: 14px;
              }
              .font-semibold {
                font-weight: 600;
              }
              .text-gray-600 {
                color: #4b5563;
              }
              .text-gray-700 {
                color: #374151;
              }
              .bg-gray-50 {
                background-color: #f9fafb;
              }
              .bg-red-50 {
                background-color: #fef2f2;
              }
              .divide-y {
                border-top: 1px solid #e5e7eb;
              }
              .divide-gray-200 > * + * {
                border-top: 1px solid #e5e7eb;
              }
              .inline-flex {
                display: inline-flex;
              }
              .px-3 {
                padding-left: 12px;
                padding-right: 12px;
              }
              .py-1 {
                padding-top: 4px;
                padding-bottom: 4px;
              }
              .rounded-full {
                border-radius: 9999px;
              }
              .font-medium {
                font-weight: 500;
              }
              .bg-red-100 {
                background-color: #fee2e2;
              }
              .text-red-800 {
                color: #991b1b;
              }
              .bg-green-100 {
                background-color: #d1fae5;
              }
              .text-green-800 {
                color: #065f46;
              }
            </style>
          </head>
          <body>
            ${tableHtml}
          </body>
        </html>
      `;
      
      // Convert HTML to image
      const image = await nodeHtmlToImage({
        html: fullHtml,
        quality: 100,
        type: 'jpeg',
        puppeteerArgs: {
          args: ['--no-sandbox', '--disable-setuid-sandbox']
        }
      });
      
      // Return the image buffer ready to be sent to Telegram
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