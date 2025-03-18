"use client"

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { convertTo12HourFormat, generateTimeSlots, formatDateForApi, formatCurrentDateForApi, isSlotClosed, generateTimeSlotsNew } from './tableHelpers';

// Import the AppointmentModal component
import AppointmentModal from '../add_slot/AddSlot'; // Adjust the path as needed
import ClosedSlotCard from '../ClosedSlotCard';

interface ClosedSlot {
  from: string;
  to: string;
  id: number;
  name: string;
  type: boolean;
  phone?: string
}

interface ApiResponse {
  message: ClosedSlot[];
}

interface ClosedSlotsTableProps {
  groupId: number;
  fieldId: string;
  selectedDate: Date;
  minUnit?: number;  // Time increment in minutes for appointments
  workingFrom: number;
  workingTo: number;
}

interface TimeSlot {
  time24: string;
  time12: string;
  isHalfHour?: boolean;
}

interface SelectedSlotInfo {
  date: string;
  from: string;
  to: string;
}

const ClosedSlotsTable: React.FC<ClosedSlotsTableProps> = ({groupId ,fieldId, selectedDate, minUnit = 30 , workingFrom = 12, workingTo = 4}) => {
  const [closedSlots, setClosedSlots] = useState<ClosedSlot[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);

  // State for the appointment modal
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [selectedSlot, setSelectedSlot] = useState<SelectedSlotInfo | null>(null);

  const [isDeletingSlot, setIsDeletingSlot] = useState<boolean>(false)
  // State for deletion modal
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
  const [slotToDelete, setSlotToDelete] = useState<ClosedSlot | null>(null);

  // State for ClosedSlotModal
  const [isClosedSlotModalOpen, setIsClosedSlotModalOpen] = useState<boolean>(false)

  // Handle click on a time slot
  const handleSlotClick = (timeSlot: string, index: number, isNextDay: boolean, closedSlot?: ClosedSlot) => {
    if (closedSlot) {
      setSlotToDelete(closedSlot);
      setIsClosedSlotModalOpen(true)
      return;
    }

    if (timeSlot.length < 5) {
      timeSlot = "0" + timeSlot;
    }

    const dateToUse = new Date(selectedDate);
    if (isNextDay) {
      dateToUse.setDate(dateToUse.getDate() + 1);
    }
    const day = String(dateToUse.getDate()).padStart(2, '0');
    const month = String(dateToUse.getMonth() + 1).padStart(2, '0');
    const year = dateToUse.getFullYear();
    const formattedDate = `${day}-${month}-${year}`;

    let nextTimeSlot = "";
    if (index + 1 < timeSlots.length) {
      nextTimeSlot = timeSlots[index + 1].time24;
      console.log("nextTimeSlot", nextTimeSlot)
    }

    if (nextTimeSlot.length < 5) {
      nextTimeSlot = "0" + nextTimeSlot;
      console.log(nextTimeSlot)
    }
    setSelectedSlot({
      date: formattedDate,
      from: timeSlot,
      to: nextTimeSlot
    });
    setIsModalOpen(true);
  };

  // Function to refresh the closed slots
  const refreshClosedSlots = async () => {
    try {
      setLoading(true);
      const response = await axios.post<ApiResponse>('/api/closed_slots', {
        date: formatDateForApi(selectedDate),
        fieldId: fieldId,
        currentDate: formatCurrentDateForApi(new Date())
      });
      const fetchedSlots = response.data.message;
      setClosedSlots(fetchedSlots);
      const generatedTimeSlots = generateTimeSlotsNew(workingFrom, workingTo, fetchedSlots, selectedDate);
      setTimeSlots(generatedTimeSlots);
      setError(null);
    } catch (err) {
      setError('Failed to fetch closed slots. Please try again.');
      console.error('Error fetching closed slots:', err);
    } finally {
      setLoading(false);
    }
  };

  // Handle deletion of a closed slot
  const handleDeleteSlot = async () => {
    if (!slotToDelete) return;

    setIsDeletingSlot(true)
    if(slotToDelete.type == false){
      // cancel dynamic slot
      try {
        await axios.post('/api/cancel_by_id', { slotId: slotToDelete.id });
        // Refresh closed slots after deletion
        await refreshClosedSlots();
        setIsDeleteModalOpen(false);
        setSlotToDelete(null);
      } catch (error) {
        console.error('Error deleting slot:', error);
        alert('فشل حذف الحجز. يرجى المحاولة مرة أخرى.');
      }
    }else{
      // cancel static slot
      console.log(closedSlots)
      console.log("id", slotToDelete.id)
      try {
        await axios.post('/api/cancel_static_slot', { slotId: slotToDelete.id, day: slotToDelete.from.split("T")[0] });
        // Refresh closed slots after deletion
        await refreshClosedSlots();
        setIsDeleteModalOpen(false);
        setSlotToDelete(null);
      } catch (error) {
        console.error('Error deleting slot:', error);
        alert('فشل حذف الحجز. يرجى المحاولة مرة أخرى.');
      }
    }
    setIsDeletingSlot(false)
    setIsClosedSlotModalOpen(false)
    
  };

  function handleCloseClosedSlotModal(){
    setIsClosedSlotModalOpen(false)
  }
  useEffect(() => {
    refreshClosedSlots();
  }, [fieldId, selectedDate, workingFrom, minUnit]);



  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500"></div>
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
      <div className="bg-white rounded-lg shadow-lg p-md-6">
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
                        cursor-pointer
                      `}
                      onClick={() => handleSlotClick(slot.time24, index, isNextDay, closedSlot)}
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
        )}
      </div>

      {/* Appointment Modal for creating a new slot */}
      {isModalOpen && selectedSlot && (
        <AppointmentModal
          groupId={groupId}
          minUnit={minUnit}
          initialData={{
            day: selectedSlot.date,
            from: selectedSlot.from,
            to: selectedSlot.to,
            tableId: fieldId
          }}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSuccess={async () => {
            setIsModalOpen(false);
            await refreshClosedSlots();
          }}
        />
      )}

      {isClosedSlotModalOpen &&(
        <ClosedSlotCard name={slotToDelete?.name || ""} from={slotToDelete?.from || ""} to={slotToDelete?.to || ""} phone={slotToDelete?.phone || ""} onDelete={handleDeleteSlot} onClose={handleCloseClosedSlotModal} isDeletingSlot={isDeletingSlot}/>
      )}      
    </div>
  );
};

export default ClosedSlotsTable;
