"use client"

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { formatDateForApi, formatCurrentDateForApi } from './tableHelpers';
import Cookies from 'js-cookie';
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
  deposit?: boolean;
  phone?: string;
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
  needDeposit?: boolean;
  depositType?: string;
  depositAmount?: number;
  depositStartCount?: number;
  isPrivate?: boolean;
  primary_color?: string;
  secondary_color?: string;
}

interface SelectedSlotInfo {
  date: string;
  from: string;
  to: string;
}

const FullDayTable: React.FC<ClosedSlotsTableProps> = ({
  groupId,
  fieldId,
  selectedDate,
  minUnit = 30,
  workingFrom = 12,
  workingTo = 4,
  needDeposit = false,
  depositAmount = null,
  depositType = "all",
  depositStartCount = 4,
  client = false,
  isPrivate = false,
  primary_color = null,
  secondary_color = null
}) => {
  const [closedSlots, setClosedSlots] = useState<ClosedSlot[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isDayBooked, setIsDayBooked] = useState<boolean>(false);
  const [bookerName, setBookerName] = useState<string>('');
  const [bookingStatus, setBookingStatus] = useState<string>('');
  const [dayBookingSlot, setDayBookingSlot] = useState<ClosedSlot | null>(null);

  // State for the appointment modal
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [selectedSlot, setSelectedSlot] = useState<SelectedSlotInfo | null>(null);

  // State for ClosedSlotModal
  const [isClosedSlotModalOpen, setIsClosedSlotModalOpen] = useState<boolean>(false);
  const [isDeletingSlot, setIsDeletingSlot] = useState<boolean>(false);
  const [phone, setPhone] = useState('');

  // Function to handle clicking on the day card
  const handleDayClick = () => {
    if (isDayBooked) {
      if (!client || (client && dayBookingSlot?.phone === phone)) {
        setIsClosedSlotModalOpen(true);
        return;
      }
      return;
    }

    // If day is not booked, prepare to create a booking for the whole day
    const day = String(selectedDate.getDate()).padStart(2, '0');
    const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
    const year = selectedDate.getFullYear();
    const formattedDate = `${day}-${month}-${year}`;

    // Set from as workingFrom and to as workingTo, converted to time strings
    const fromHour = Math.floor(workingFrom);
    const fromMinute = (workingFrom - fromHour) * 60;
    const toHour = Math.floor(workingTo);
    const toMinute = (workingTo - toHour) * 60;

    const from = `${String(fromHour).padStart(2, '0')}:${String(fromMinute).padStart(2, '0')}`;
    const to = `${String(toHour).padStart(2, '0')}:${String(toMinute).padStart(2, '0')}`;

    setSelectedSlot({
      date: formattedDate,
      from: from,
      to: to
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

      // Determine if any slot is booked for the day
      if (fetchedSlots.length > 0) {
        setIsDayBooked(true);
        setDayBookingSlot(fetchedSlots[0]); // Store the first booking for reference
        setBookerName(fetchedSlots[0].name);
        setBookingStatus(fetchedSlots[0].status || 'confirmed');
      } else {
        setIsDayBooked(false);
        setDayBookingSlot(null);
        setBookerName('');
        setBookingStatus('');
      }
      
      setError(null);
    } catch (err) {
      setError('Failed to fetch bookings. Please try again.');
      console.error('Error fetching closed slots:', err);
    } finally {
      setLoading(false);
    }
  };

  // Handle the refresh button
  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshClosedSlots();
    setIsRefreshing(false);
  };

  // Handle deletion of a booking
  const handleDeleteBooking = async () => {
    if (!dayBookingSlot) return;

    setIsDeletingSlot(true);
    
    
    if (dayBookingSlot.type == false) {
      // Cancel dynamic slot
      if (client) {
        try {
          await axios.post('/api/cancel', { 
            phone: phone, 
            groupId: groupId, 
            slotId: dayBookingSlot.id, 
            currentDate: formatCurrentDateForApi(new Date()) 
          });
          await refreshClosedSlots();
        } catch (error) {
          console.error('Error deleting booking:', error);
          alert('لا يمكنك الغاء الحجز');
        }
      } else {
        try {
          await axios.post('/api/cancel_by_id', { slotId: dayBookingSlot.id });
          await refreshClosedSlots();
        } catch (error) {
          console.error('Error deleting booking:', error);
          alert('فشل حذف الحجز. يرجى المحاولة مرة أخرى.');
        }
      }
    } else {
      // Cancel static slot
      try {
        await axios.post('/api/cancel_static_slot', { 
          slotId: dayBookingSlot.id, 
          day: dayBookingSlot.from.split("T")[0] 
        });
        await refreshClosedSlots();
      } catch (error) {
        console.error('Error deleting booking:', error);
        alert('فشل حذف الحجز. يرجى المحاولة مرة أخرى.');
      }
    }
    
    setIsDeletingSlot(false);
    setIsClosedSlotModalOpen(false);
  };

  function handleCloseClosedSlotModal() {
    setIsClosedSlotModalOpen(false);
  }

  useEffect(() => {
    refreshClosedSlots();
  }, [fieldId, selectedDate]);

  // Check for stored phone on mount
  useEffect(() => {
    if (client) {
      const storedPhone = Cookies.get('user_phone');
      if (storedPhone) {
        setPhone(storedPhone);
      }
    }
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div 
          className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2" 
          style={{borderColor: primary_color && client ? primary_color : '#00c951'}}
        ></div>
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
        <div 
          className="flex justify-between items-center rounded-t-lg p-4" 
        >
          
          <button 
            onClick={handleRefresh}
            className="flex items-center justify-center px-4 py-2 text-green-500 rounded-md transition-colors"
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

        {/* Day Card UI */}
        <div 
          className={`
            w-full p-6 rounded-lg shadow-md my-4 cursor-pointer transition-all duration-200
            ${isDayBooked ? 
              bookingStatus === "pending" ? 'bg-yellow-50 hover:bg-yellow-100' : 'bg-red-50 hover:bg-red-100' 
              : 'bg-green-50 hover:bg-green-100'}
          `}
          onClick={handleDayClick}
        >
          <div className="flex justify-between items-center">
            <div className="flex flex-col">
              <h3 className="text-xl font-semibold">
                {selectedDate.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' })}
              </h3>
              <p className="text-gray-600 mt-2">
                {isDayBooked ? 
                  (!client || (client && dayBookingSlot?.phone === phone)) ? 
                    `محجوز بواسطة: ${bookerName}` : 'محجوز' 
                  : 'اضغط للحجز'}
              </p>
            </div>
            <span 
              className={`
                inline-flex items-center px-4 py-2 rounded-full text-sm font-medium
                ${bookingStatus === "pending" ? 'bg-yellow-100 text-yellow-800' : 
                  isDayBooked ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}
              `}
            >
              {bookingStatus === "pending" ? 'انتظار الدفع' : 
                isDayBooked ? 'محجوز' : 'متاح'}
            </span>
          </div>
        </div>
      </div>

      {/* Appointment Modal for creating a new booking */}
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
              depositAmount: depositAmount ? depositAmount : 0,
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
            isFullDay={true}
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
            isFullDay={true}
          />
        )
      )}

      {/* Closed Slot Modal for viewing/deleting a booking */}
      {isClosedSlotModalOpen && dayBookingSlot && (
        <ClosedSlotCard 
          name={dayBookingSlot.name || ""} 
          from={dayBookingSlot.from || ""} 
          to={dayBookingSlot.to || ""} 
          phone={dayBookingSlot.phone || ""} 
          slotId={dayBookingSlot.id} 
          status={dayBookingSlot.status} 
          isClient={client}
          groupId={groupId}
          fieldId={parseInt(fieldId)}
          minUnit={minUnit}
          deposit={dayBookingSlot?.deposit || false}
          deposit_price={dayBookingSlot?.deposite_price || 0}
          total_price={dayBookingSlot?.total_price || 0}
          onDelete={handleDeleteBooking} 
          onClose={handleCloseClosedSlotModal} 
          isDeletingSlot={isDeletingSlot}
          onSuccess={refreshClosedSlots}
          isFullDay={true}
        />
      )}
    </div>
  );
};

export default FullDayTable;