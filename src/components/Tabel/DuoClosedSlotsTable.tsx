"use client"

import React, { useState, useEffect } from 'react';
import Cookies from 'js-cookie';
import axios from 'axios';
import { convertTo12HourFormat, generateTimeSlots, formatDateForApi, formatCurrentDateForApi, isSlotClosed, generateTimeSlotsNew, decimalToTime } from './tableHelpers';
import AppointmentModal from '../add_slot/AddSlot';
import AddSlotClient from '../add_slot/AddSlotClient';
import ClosedSlotCard from '../ClosedSlotCard';
import { color } from 'framer-motion';

interface ClosedSlot {
  from: string;
  to: string;
  id: number;
  name: string;
  type: boolean;
  status?: string;
  phone?: string;
  deposite_price? : number
  total_price?: number
  deposit?: boolean
}

interface ApiResponse {
  message: ClosedSlot[];
}

interface DuoClosedSlotsTableProps {
  groupId: number;
  field1Id: string;
  field2Id: string;
  field1Name: string;
  field2Name: string;
  selectedDate: Date;
  minUnit: number;
  workingFrom: number;
  workingTo: number;
  client?: boolean;
  needDeposit1?: boolean;
  needDeposit2?: boolean;
  depositType? : string;
  depositStartCount? : number
  depositAmount? :number
  isPrivate?: boolean;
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

const DuoClosedSlotsTable: React.FC<DuoClosedSlotsTableProps> = ({
  groupId,
  field1Id,
  field2Id,
  field1Name,
  field2Name,
  selectedDate,
  minUnit = 30,
  workingFrom = 12,
  workingTo = 4,
  needDeposit1 = false,
  needDeposit2 = false,
  depositType = "all",
  depositStartCount = 4,
  depositAmount = null,
  client = false,
  isPrivate = false,
  primary_color = null,
  secondary_color = null,
  isParent= false
}) => {
  const [field1ClosedSlots, setField1ClosedSlots] = useState<ClosedSlot[]>([]);
  const [field2ClosedSlots, setField2ClosedSlots] = useState<ClosedSlot[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [selectedSlot, setSelectedSlot] = useState<SelectedSlotInfo | null>(null);
  const [selectedFieldId, setSelectedFieldId] = useState<string>("");
  const [selectedNeedDeposit, setSelectedNeedDeposit] = useState<boolean>(false);
  const [selectedDepositType, setSelectedDepositType] = useState<string>("")
  const [selectedDepositStartCount, setSelectedDepositStartCount] = useState<number>(4)
  const [selectedIsManualDeposit, setSelectedIsManualDeposit] = useState(false)

  const [isDeletingSlot, setIsDeletingSlot] = useState<boolean>(false);
  const [isClosedSlotModalOpen, setIsClosedSlotModalOpen] = useState<boolean>(false);
  const [slotToDelete, setSlotToDelete] = useState<ClosedSlot | null>(null);
  const [phone, setPhone] = useState('');

  // Function to fetch closed slots for a specific field
  const fetchClosedSlots = async (fieldId: string): Promise<ClosedSlot[]> => {
    try {
      const response = await axios.post<ApiResponse>('/api/closed_slots', {
        date: formatDateForApi(selectedDate),
        fieldId: fieldId,
        currentDate: formatCurrentDateForApi(new Date())
      });
      return response.data.message;
    } catch (err) {
      console.error('Error fetching closed slots:', err);
      throw err;
    }
  };

  // Function to refresh both fields' closed slots
  const refreshClosedSlots = async () => {
    try {
      setLoading(true);
      const [field1Slots, field2Slots] = await Promise.all([
        fetchClosedSlots(field1Id),
        fetchClosedSlots(field2Id)
      ]);
      
      setField1ClosedSlots(field1Slots);
      setField2ClosedSlots(field2Slots);
      
      // Generate time slots based on working hours
      const generatedTimeSlots = generateTimeSlotsNew(workingFrom, workingTo, field1Slots, selectedDate, isParent);
      setTimeSlots(generatedTimeSlots);
      setError(null);
    } catch (err) {
      setError('Failed to fetch closed slots. Please try again.');
      console.error('Error fetching closed slots:', err);
    } finally {
      setLoading(false);
    }
  };

  // Handle click on a time slot for either field
  const handleSlotClick = (timeSlot: string, fieldId: string, needDeposit: boolean, index: number, isNextDay: boolean, closedSlot?: ClosedSlot) => {
    if (closedSlot) {
      if(!client || client && closedSlot.phone === phone) {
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
    setSelectedFieldId(fieldId);
    setSelectedNeedDeposit(needDeposit);
    setSelectedDepositType(depositType)
    setSelectedDepositStartCount(depositStartCount)
    setIsModalOpen(true);
  };

  // Handle deletion of a closed slot
  const handleDeleteSlot = async () => {
    if (!slotToDelete) return;

    setIsDeletingSlot(true);
    try {
      if(slotToDelete.type == false) {
        if(client) {
          await axios.post('/api/cancel', { 
            phone: phone,
            groupId: groupId,
            slotId: slotToDelete.id,
            currentDate: formatCurrentDateForApi(new Date())
          });
        } else {
          await axios.post('/api/cancel_by_id', { slotId: slotToDelete.id });
        }
      } else {
        await axios.post('/api/cancel_static_slot', {
          slotId: slotToDelete.id,
          day: slotToDelete.from.split("T")[0]
        });
      }
      await refreshClosedSlots();
    } catch (error) {
      console.error('Error deleting slot:', error);
      alert(client ? 'لا يمكنك الغاء الحجز' : 'فشل حذف الحجز. يرجى المحاولة مرة أخرى.');
    } finally {
      setIsDeletingSlot(false);
      setIsClosedSlotModalOpen(false);
      setSlotToDelete(null);
    }
  };

  // Handle refresh button click
  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshClosedSlots();
    setIsRefreshing(false);
  };

  // Initial load and dependency changes
  useEffect(() => {
    refreshClosedSlots();
  }, [field1Id, field2Id, selectedDate, workingFrom, minUnit]);

  // Load phone from cookie for client mode
  useEffect(() => {
    if(client) {
      const storedPhone = Cookies.get('user_phone');
      if (storedPhone) {
        setPhone(storedPhone);
      }
    }
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 " style={{borderColor: primary_color && client? primary_color : '#00c951'}}></div>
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
          <h2 className="text-2xl font-bold"  style={{color: secondary_color && client? secondary_color: 'black'}}>
            جدول الحجوزات ليوم {selectedDate.toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </h2>
          <button 
            onClick={handleRefresh}
            className="flex items-center justify-center px-4 py-2 text-green-500 rounded-md transition-colors"
            style={{color: secondary_color && client? secondary_color: '#00c951'}}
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
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            )}
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-50">
                <th className="w-24 px-4 py-4 text-right text-sm font-semibold text-gray-600">الوقت</th>
                <th className="flex-1 px-6 py-4 text-right text-sm font-semibold text-gray-600">{field1Name}</th>
                <th className="flex-1 px-6 py-4 text-right text-sm font-semibold text-gray-600">{field2Name}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {timeSlots.map((slot, index) => {
                const field1ClosedSlot = isSlotClosed(slot.time24, field1ClosedSlots, selectedDate, workingTo, workingFrom);
                const field2ClosedSlot = isSlotClosed(slot.time24, field2ClosedSlots, selectedDate, workingTo, workingFrom);
                const [hourStr] = slot.time24.split(':');
                const hour = parseInt(hourStr);
                let isNextDay = hour >= 0 && hour < workingTo;

                if (workingTo > workingFrom) {
                  isNextDay = false;
                }

                return (
                  <tr key={index} className={`${slot.isHalfHour ? 'bg-gray-50' : ''} ${field1ClosedSlot && field2ClosedSlot && field1ClosedSlot.status !== "pending" && field2ClosedSlot.status !== "pending" ? 'bg-red-100' : ''}`}>
                    <td className="w-24 px-4 py-4 text-right">
                      <span className="text-gray-700">
                        {slot.time12} {isNextDay ? '(اليوم التالي)' : ''}
                      </span>
                      
                    </td>
                    
                    {/* Field 1 Status */}
                    <td 
                      onClick={() => handleSlotClick(slot.time24, field1Id, needDeposit1, index, isNextDay, field1ClosedSlot)}
                      className={`px-6 py-4 text-right cursor-pointer ${
                        field1ClosedSlot && field1ClosedSlot.status !== "pending" 
                          ? 'bg-red-100 hover:bg-red-200' 
                          : 'hover:bg-gray-50'
                      }`}
                    >
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                        field1ClosedSlot 
                          ? field1ClosedSlot.status === "pending"
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-200 text-red-900'
                          : 'bg-green-100 text-green-800'
                      }`}>
                        {field1ClosedSlot 
                          ? field1ClosedSlot.status === "pending"
                            ? 'في انتظار الدفع'
                            : 'محجوز'
                          : 'متاح'
                        }
                      </span>
                    </td>
                    
                    {/* Field 2 Status */}
                    <td 
                      onClick={() => handleSlotClick(slot.time24, field2Id, needDeposit2, index, isNextDay, field2ClosedSlot)}
                      className={`px-6 py-4 text-right cursor-pointer ${
                        field2ClosedSlot && field2ClosedSlot.status !== "pending"
                          ? 'bg-red-100 hover:bg-red-200' 
                          : 'hover:bg-gray-50'
                      }`}
                    >
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                        field2ClosedSlot 
                          ? field2ClosedSlot.status === "pending"
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-200 text-red-900'
                          : 'bg-green-100 text-green-800'
                      }`}>
                        {field2ClosedSlot 
                          ? field2ClosedSlot.status === "pending"
                            ? 'في انتظار الدفع'
                            : 'محجوز'
                          : 'متاح'
                        }
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal for creating a new slot */}
      {isModalOpen && selectedSlot && (
        client ? (
          <AddSlotClient
            groupId={groupId}
            minUnit={minUnit}
            initialData={{
              day: selectedSlot.date,
              from: selectedSlot.from,
              to: selectedSlot.to,
              tableId: selectedFieldId,
              needDeposit: selectedNeedDeposit,
              depositAmount: depositAmount? depositAmount : 0,
              isPrivate: isPrivate,
              depositType: selectedDepositType,
              depositStartCount: selectedDepositStartCount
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
              tableId: selectedFieldId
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

      {/* Modal for closed slot actions */}
      {isClosedSlotModalOpen && (
        <ClosedSlotCard
          name={slotToDelete?.name || ""}
          from={slotToDelete?.from || ""}
          to={slotToDelete?.to || ""}
          phone={slotToDelete?.phone || ""}
          slotId={slotToDelete?.id || 0}
          groupId={groupId}
          deposit={slotToDelete?.deposit || false}
          deposit_price={slotToDelete?.deposite_price || 0}
          total_price={slotToDelete?.total_price || 0}
          fieldId={parseInt(selectedFieldId)}
          onDelete={handleDeleteSlot}
          minUnit={minUnit}
          onClose={() => setIsClosedSlotModalOpen(false)}
          isDeletingSlot={isDeletingSlot}
        />
      )}
    </div>
  );
};

export default DuoClosedSlotsTable;
