import { supabase } from '@/lib/supabase'
import {generateTimeSlotsNew, formatCurrentDateForApi, isSlotClosed} from '../../../components/Tabel/tableHelpers'
import nodeHtmlToImage from 'node-html-to-image';


export function create_message(message, fieldData){
    let created_message = ""
    if(message.action == "add"){
        created_message = `
        🆕 حجز جديد

        👤 ${message.name}
        🗓️ يوم ${formatDateTime(message.from).dayName} ${formatDateTime(message.from).dayDate}
        ⏰ ${formatDateTime(message.from).time} ${formatDateTime(message.from).period} ⬅️ ${formatDateTime(message.to).time} ${formatDateTime(message.to).period}
        🏟️ ${fieldData.name}

        `;
    }else if(message.action == "edit"){
        created_message = `
        ✏️ تعديل حجز

        👤 ${message.name}
        🗓️ يوم ${formatDateTime(message.from).dayName} ${formatDateTime(message.from).dayDate}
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
    const selectedDate = formatDateTime(message).date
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
              table {
                width: 100%;
                border-collapse: collapse;
              }
              th, td {
                padding: 12px;
                text-align: right;
                border-bottom: 1px solid #e2e8f0;
              }
              th {
                background-color: #f8fafc;
                font-weight: bold;
                color: #4b5563;
              }
              .available {
                background-color: #d1fae5;
                color: #065f46;
                border-radius: 9999px;
                padding: 4px 12px;
                display: inline-block;
              }
              .booked {
                background-color: #fee2e2;
                color: #b91c1c;
                border-radius: 9999px;
                padding: 4px 12px;
                display: inline-block;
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
    const workingTo = fieldData.working_to
    const workingFrom = fieldData.working_from
    // Function to refresh the closed slots
    try {
      const response = await axios.post('/api/closed_slots', {
        date: formatDateForApi(selectedDate),
        fieldId: fieldId,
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

    html = `

    <div className="rtl font-arabic p-md-6" dir="rtl">
      <div className="bg-white rounded-lg shadow-lg p-md-6">
        <div className="flex justify-between items-center p-4">
          <h2 className="text-2xl font-bold text-gray-800">
            جدول الحجوزات ليوم ${selectedDate.toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">الوقت</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">الحالة</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">محجوز بواسطة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              ${timeSlots.map((slot, index) => {
                const closedSlot = isSlotClosed(slot.time24, closedSlots, selectedDate, workingTo, workingFrom);
                const [hourStr] = slot.time24.split(':');
                const hour = parseInt(hourStr);
                let isNextDay = hour >= 0 && hour < workingTo;


                // start and end in the same day
                if (workingTo > workingFrom){
                  isNextDay = false
                }

                return (
                  <tr 
                    key={index}
                    className={`
                      ${!closedSlot ? 'hover:bg-gray-50' : 'hover:bg-red-100'} transition-colors 
                      ${closedSlot ? 'bg-red-50' : ''} 
                      ${slot.isHalfHour ? 'bg-gray-50' : ''}
                    `}

                  >
                    <td className="px-6 py-4 text-right">
                      <span className="text-gray-700">
                        {slot.time12} {isNextDay ? '(اليوم التالي)' : ''}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {closedSlot ? (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
                          محجوز
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                          متاح
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right text-gray-700">
                      {closedSlot ? closedSlot.name : '-'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
    `

    return html
}



function formatDateTime(isoString) {
    const daysInArabic = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
    const amPmArabic = { AM: "صباحًا", PM: "مساءً" };

    const date = new Date(isoString);

    // Extract components
    const fullDate = date.toISOString().split("T")[0]; // Get YYYY-MM-DD format
    const dayName = daysInArabic[date.getDay()];
    let hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, "0");

    // Convert to 12-hour format
    const period = hours >= 12 ? amPmArabic.PM : amPmArabic.AM;
    hours = hours % 12 || 12;

    return {
        date: fullDate,   // Returns YYYY-MM-DD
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