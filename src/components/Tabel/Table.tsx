"use client"

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { convertTo12HourFormat, generateTimeSlots, formatDateForApi, formatCurrentDateForApi, isSlotClosed, generateTimeSlotsNew , decimalToTime} from './tableHelpers';
import Cookies from 'js-cookie';

// Import the AppointmentModal components
import AppointmentModal from '../add_slot/AddSlot';
import AddSlotClient from '../add_slot/AddSlotClient';
import ClosedSlotCard from '../ClosedSlotCard';

interface ClosedSlot {
  from: string;
  to: string;
  id: number;
  name: string;
  type: boolean;
  status?: string;
  deposit?: boolean
  phone?: string
  is_parent?: boolean
  field_id?: string | number
  deposite_price? : number
  total_price?: number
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
  client?: boolean;
  needDeposit?: boolean
  depositType? : string
  depositAmount? :number
  depositStartCount? : number
  isPrivate? : boolean
  primary_color?: string;
  secondary_color?: string;
  isParent? : boolean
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

const ClosedSlotsTable: React.FC<ClosedSlotsTableProps> = ({groupId ,fieldId, selectedDate, minUnit = 30 , workingFrom = 12, workingTo = 4, needDeposit = false, depositAmount = null , depositType= "all", depositStartCount = 4 ,client = false, isPrivate = false, primary_color= null, secondary_color= null, isParent = false}) => {
  const [closedSlots, setClosedSlots] = useState<ClosedSlot[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  // Add state for refresh button loading
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // State for the appointment modal
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [selectedSlot, setSelectedSlot] = useState<SelectedSlotInfo | null>(null);

  const [isDeletingSlot, setIsDeletingSlot] = useState<boolean>(false)
  // State for deletion modal
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
  const [slotToDelete, setSlotToDelete] = useState<ClosedSlot | null>(null);

  // State for ClosedSlotModal
  const [isClosedSlotModalOpen, setIsClosedSlotModalOpen] = useState<boolean>(false)
  const [phone, setPhone] = useState('');
  
  // Helper function to check if slot is from different field
  const isFromDifferentField = (closedSlot: ClosedSlot): boolean => {
    return isParent && closedSlot.field_id != fieldId;
  };

  // Helper function to check if slot is a full field booking
  const isFullFieldBooking = (closedSlot: ClosedSlot): boolean => {
    return !isParent && closedSlot.is_parent == true;
  };

  // Handle click on a time slot
  const handleSlotClick = (timeSlot: string, index: number, isNextDay: boolean, closedSlot?: ClosedSlot) => {
    if (closedSlot) {
      // If it's from a different field and isParent is true, don't allow interaction
      if (isFromDifferentField(closedSlot)) {
        return;
      }
      
      // If it's a full field booking and current field is not parent, don't allow interaction
      if (isFullFieldBooking(closedSlot)) {
        return;
      }
      
      if(!client || client && closedSlot.phone == phone){
        setSlotToDelete(closedSlot);
        setIsClosedSlotModalOpen(true);
        return;
      }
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
    } else {
      nextTimeSlot = decimalToTime(workingTo);
    }
  
    if (nextTimeSlot.length < 5) {
      nextTimeSlot = "0" + nextTimeSlot;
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
      console.log("fetched slots", response)
      setClosedSlots(fetchedSlots);
      const generatedTimeSlots = generateTimeSlotsNew(workingFrom, workingTo, fetchedSlots, selectedDate, isParent);
      setTimeSlots(generatedTimeSlots);
      setError(null);
    } catch (err) {
      setError('Failed to fetch closed slots. Please try again.');
      console.error('Error fetching closed slots:', err);
    } finally {
      setLoading(false);
    }
  };

  // Add a handler for the refresh button
  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshClosedSlots();
    setIsRefreshing(false);
  };

  // Handle deletion of a closed slot
  const handleDeleteSlot = async () => {
    if (!slotToDelete) return;

    setIsDeletingSlot(true)
    if(slotToDelete.type == false){
      // cancel dynamic slot
      if(client){
        try {
          await axios.post('/api/cancel', { phone: phone, groupId: groupId , slotId: slotToDelete.id, currentDate: formatCurrentDateForApi(new Date()) });
          // Refresh closed slots after deletion
          await refreshClosedSlots();
          setIsDeleteModalOpen(false);
          setSlotToDelete(null);
        } catch (error) {
          console.error('Error deleting slot:', error);
          alert('لا يمكنك الغاء الحجز');
        }
      }else{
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


  // Check for stored phone on mount
  useEffect(() => {
    if(client){
      const storedPhone = Cookies.get('user_phone');
      if (storedPhone) {
        setPhone(storedPhone);
      }
    }
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2" style={{borderColor: primary_color && client? primary_color : '#00c951'}}></div>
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
        <div className="flex justify-between items-center rounded-t-lg p-4" style={{backgroundColor: primary_color && client? primary_color : 'unset'}}>
          <h2 className="text-2xl font-bold text-gray-800" style={{color: secondary_color && client? secondary_color: 'black'}}>
            جدول يوم {selectedDate.toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </h2>
          <button 
            onClick={handleRefresh}
            style={{color: secondary_color && client? secondary_color: '#00c951'}}
            className="flex items-center justify-center px-4 py-2 text-green-500 rounded-md  transition-colors"
            disabled={isRefreshing}
          >
            {isRefreshing ? (
              <>
                <svg className="animate-spin h-5 w-5 text-white ml-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>جاري التحديث...</span>
              </>
            ) : (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </>
            )}
          </button>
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
              {timeSlots.map((slot, index) => {
                const closedSlot = isSlotClosed(slot.time24, closedSlots, selectedDate, workingTo, workingFrom);
                const [hourStr] = slot.time24.split(':');
                const hour = parseInt(hourStr);
                let isNextDay = hour >= 0 && hour < workingTo;
                const isDifferentField = closedSlot ? isFromDifferentField(closedSlot) : false;
                const isFullField = closedSlot ? isFullFieldBooking(closedSlot) && !client : false;


                // start and end in the same day
                if (workingTo > workingFrom){
                  isNextDay = false
                }

                return (
                  <tr 
                    key={index}
                    className={`
                      ${!closedSlot ? 'hover:bg-gray-50' : 
                        isDifferentField ? 'hover:bg-orange-100' : 
                        isFullField ? 'hover:bg-blue-100' : 
                        'hover:bg-red-100'} transition-colors 
                      ${closedSlot ? 
                        (isDifferentField ? 'bg-orange-50' : 
                         isFullField ? 'bg-blue-50' : 
                         'bg-red-50') : ''} 
                      ${closedSlot?.status == "pending" && !isDifferentField && !isFullField ? 'bg-yellow-50': ''}
                      ${slot.isHalfHour ? 'bg-gray-50' : ''}
                      ${isDifferentField || isFullField ? '' : 'cursor-pointer'}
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
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                          isDifferentField 
                            ? 'bg-orange-100 text-orange-800' 
                            : isFullField
                              ? 'bg-blue-100 text-blue-800'
                              : closedSlot.status == "pending"
                                ? 'bg-yellow-100 text-yellow-800' 
                                : 'bg-red-100 text-red-800'
                        }`}>
                          {isDifferentField 
                            ? 'غير متاح' 
                            : isFullField
                              ? 'ملعب كامل'
                              : closedSlot.status == "pending"
                                ? 'انتظار الدفع' 
                                : 'محجوز'
                          }
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                          متاح
                        </span>
                      )}
                    </td>
                    
                    <td className="px-6 py-4 text-right text-gray-700">
                      {closedSlot && !isDifferentField && (!client || client && closedSlot?.phone == phone) ? closedSlot.name : '-'}
                      {closedSlot && !client && closedSlot?.deposit && depositType == 'some' && !isDifferentField && !isFullField ? '- عربون': ''}
                    </td>
                    
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Appointment Modal for creating a new slot */}
      {isModalOpen && selectedSlot && (
        client ? (
          <AddSlotClient
            groupId={groupId}
            minUnit={minUnit}
            initialData={{
              day: selectedSlot.date,
              from: selectedSlot.from,
              to: selectedSlot.to,
              tableId: fieldId,
              needDeposit: needDeposit,
              depositAmount: depositAmount? depositAmount : 0,
              depositType: depositType,
              depositStartCount: depositStartCount,
              isPrivate: isPrivate,
            }}
            primary_color={primary_color || ''}
            secondary_color={secondary_color || ''}
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onSuccess={async () => {
              setIsModalOpen(false);
              await refreshClosedSlots();
            }}
          />
        ) : (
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
        )
      )}

      {isClosedSlotModalOpen && (
        <ClosedSlotCard 
          name={slotToDelete?.name || ""} 
          from={slotToDelete?.from || ""} 
          to={slotToDelete?.to || ""} 
          phone={slotToDelete?.phone || ""} 
          slotId={slotToDelete?.id || 0}
          deposit={slotToDelete?.deposit || false}
          deposit_price={slotToDelete?.deposite_price || 0}
          total_price={slotToDelete?.total_price || 0}
          groupId={groupId}
          fieldId={parseInt(fieldId)} 
          status={slotToDelete?.status} 
          isClient={client}
          onDelete={handleDeleteSlot} 
          onClose={handleCloseClosedSlotModal}
          minUnit={minUnit} 
          isDeletingSlot={isDeletingSlot}
          onSuccess={refreshClosedSlots}
        />
      )}
    </div>
  );
};

export default ClosedSlotsTable;