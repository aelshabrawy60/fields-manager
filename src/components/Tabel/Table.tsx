"use client"

import React, { useState, useEffect } from 'react';
import axios from 'axios';

interface ClosedSlot {
  from: string;
  to: string;
  id: number;
  name: string;
}

interface ApiResponse {
  message: ClosedSlot[];
}

interface ClosedSlotsTableProps {
  fieldId: string;
  selectedDate: Date;
}

interface TimeSlot {
  time24: string;
  time12: string;
  isHalfHour?: boolean;
}

const ClosedSlotsTable: React.FC<ClosedSlotsTableProps> = ({ fieldId, selectedDate }) => {
    const [closedSlots, setClosedSlots] = useState<ClosedSlot[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  
    // Convert 24-hour format to Arabic AM/PM format
    const convertTo12HourFormat = (hour: number, minutes: number = 0): string => {
      const isPM = hour >= 12;
      const hour12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
      const minutesStr = minutes === 0 ? '00' : minutes.toString();
      
      return `${hour12}:${minutesStr} ${isPM ? 'م' : 'ص'}`;
    };
  
    // Generate time slots from 12 PM to 4 AM next day
    const generateTimeSlots = (closedSlotsList: ClosedSlot[]): TimeSlot[] => {
      const slots: TimeSlot[] = [];
      const processedHalfHours = new Set<string>();
      
      // First, add all standard hourly slots
      // Add afternoon slots (12 PM to 11 PM)
      for (let hour = 12; hour <= 23; hour++) {
        slots.push({
          time24: `${hour}:00`,
          time12: convertTo12HourFormat(hour)
        });
      }
      
      // Add early morning slots (12 AM to 4 AM)
      for (let hour = 0; hour <= 4; hour++) {
        slots.push({
          time24: `${hour}:00`,
          time12: convertTo12HourFormat(hour)
        });
      }
      
      // Now, add half-hour slots for bookings that end at half-hour marks
      closedSlotsList.forEach(slot => {
        const toTime = new Date(slot.to);
        const minutes = toTime.getMinutes();
        
        if (minutes === 30) {
          const hour = toTime.getHours();
          const halfHourSlot = `${hour}:30`;
          
          // Only add if we haven't already added this half-hour slot
          if (!processedHalfHours.has(halfHourSlot)) {
            processedHalfHours.add(halfHourSlot);
            
            // Find where to insert the half-hour slot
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
              // If we can't find a place to insert, add it to the end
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
        
        // Handle the day boundary (after midnight)
        const valueA = (hourA >= 0 && hourA <= 4) ? hourA + 24 : hourA;
        const valueB = (hourB >= 0 && hourB <= 4) ? hourB + 24 : hourB;
        
        if (valueA !== valueB) return valueA - valueB;
        return minutesA - minutesB;
      });
    };
  
    // Format date for API request (DD-MM-YYYY)
    const formatDateForApi = (date: Date): string => {
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}-${month}-${year}`;
    };

    // Format date and time for API request (YYYY-MM-DD HH:MM:SS)
    const formatCurrentDateForApi = (date: Date): string => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');
        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    };
  
    // Check if a slot is closed
    const isSlotClosed = (timeSlot: string): ClosedSlot | undefined => {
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
  
    useEffect(() => {
        const fetchClosedSlots = async () => {
          try {
            setLoading(true);
            const response = await axios.post<ApiResponse>('/api/closed_slots', {
              date: formatDateForApi(selectedDate),
              fieldId: fieldId,
              currentDate: formatCurrentDateForApi(new Date())
            });
            
            const fetchedSlots = response.data.message;
            setClosedSlots(fetchedSlots);
            
            // Generate time slots based on the closed slots
            const generatedTimeSlots = generateTimeSlots(fetchedSlots);
            setTimeSlots(generatedTimeSlots);
            
            setError(null);
          } catch (err) {
            setError('Failed to fetch closed slots. Please try again.');
            console.error('Error fetching closed slots:', err);
          } finally {
            setLoading(false);
          }
        };
    
        fetchClosedSlots();
      }, [fieldId, selectedDate]);

      if (loading) {
        return (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        );
      }
    
      if (error) {
        return (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
            <strong className="font-bold">Error!</strong>
            <span className="block sm:inline"> {error}</span>
          </div>
        );
      }
  
    return (
      <div className="rtl font-arabic p-md-6" dir="rtl">
        <div className="bg-white rounded-lg shadow-lg  p-md-6">
        <h2 className="text-2xl p-4 font-bold mb-6 text-right text-gray-800">
          جدول الحجوزات ليوم {selectedDate.toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </h2>
  
          {loading && (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border-r-4 border-red-500 p-4 rounded-lg mb-6" role="alert">
            <div className="flex">
              <div className="mr-3">
                <svg className="h-6 w-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div>
                <p className="text-red-800">خطأ في تحميل البيانات. يرجى المحاولة مرة أخرى.</p>
              </div>
            </div>
          </div>
        )}
  
          {!loading && !error && (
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
                  {timeSlots.map((slot, index) => {
                    const closedSlot = isSlotClosed(slot.time24);
                    const [hourStr] = slot.time24.split(':');
                    const hour = parseInt(hourStr);
                    const isNextDay = hour >= 0 && hour <= 4;
                    
                    return (
                      <tr key={index} className={`hover:bg-gray-50 transition-colors ${closedSlot ? 'bg-red-50' : ''} ${slot.isHalfHour ? 'bg-gray-50' : ''}`}>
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
          )}
        </div>
      </div>
    );
  };
  
  export default ClosedSlotsTable;