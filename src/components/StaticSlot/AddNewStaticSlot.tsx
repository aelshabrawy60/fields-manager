import React, { useState, useEffect } from 'react';
import axios from 'axios';
import PhoneInput from 'react-phone-number-input';
import 'react-phone-number-input/style.css';
import { isPossiblePhoneNumber, isValidPhoneNumber } from 'libphonenumber-js';
import PlayerChooser from '../PlayerChooser';
// Interface for the appointment data
interface AppointmentData {
    name: string;
    phone: string;
    day: number;
    from: string;
    to: string;
    currentDate: string;
    tableId: number;
    groupId: number;
    occurrenceOffset: number;  // Added this field for the API
    playerId?: string;
}

// Interface for Player from PlayerChooser
interface Player {
  name: string;
  id: string;
  phone: string;
}

// Interface for initial data that can be passed to pre-fill the form
interface InitialData {
  day?: string;
  from?: string;
  to?: string;
  tableId?: string;
}

// Interface for component props
interface AppointmentModalProps {
  groupId: number
  minUnit?: number; // Time increment in minutes
  initialData?: InitialData; // Optional pre-filled data
  fieldId: number;
  isOpen?: boolean; // Control modal visibility externally
  onClose: () => void; // Callback when modal is closed
  onSuccess: () => void; // Callback when appointment is successfully added
}

const AddNewStaticSlot: React.FC<AppointmentModalProps> = ({ 
  groupId,
  minUnit = 60,
  initialData,
  fieldId,
  isOpen = false,
  onClose,
  onSuccess
}) => {
  const [isModalOpen, setIsModalOpen] = useState(isOpen);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [registrationStatus, setRegistrationStatus] = useState<string | null>(null);
  const [selectedDay, setSelectedDay] = useState<number>(1); // Default to Monday
  const [weekOption, setWeekOption] = useState<'next' | 'afterNext' | 'thirdNext'>('next');
  const [fromTime, setFromTime] = useState('18:00'); // Default 6:00 PM
  const [toTime, setToTime] = useState('19:00');     // Default 7:00 PM
  
  // Format current date as YYYY-MM-DD HH:MM:SS
  const getCurrentDateTime = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
  };

  // Convert week option to occurrence offset
  const getOccurrenceOffset = (option: 'next' | 'afterNext' | 'thirdNext'): number => {
    switch (option) {
      case 'next': return 0;
      case 'afterNext': return 1;
      case 'thirdNext': return 2;
      default: return 0;
    }
  };
  
  const [formData, setFormData] = useState<AppointmentData>({
    name: '',
    phone: '',
    day: selectedDay,
    from: fromTime,
    to: toTime,
    currentDate: getCurrentDateTime(),
    tableId: fieldId,
    groupId: groupId,
    occurrenceOffset: getOccurrenceOffset(weekOption)
  });
  
  // Update modal state when isOpen prop changes
  useEffect(() => {
    setIsModalOpen(isOpen);
  }, [isOpen]);
  
  // Update the form data whenever selectedDay or weekOption changes
  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      tableId: fieldId,
      day: selectedDay,
      occurrenceOffset: getOccurrenceOffset(weekOption)
    }));
  }, [selectedDay, weekOption, fieldId]);

  // Update form data when time changes
  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      from: fromTime,
      to: toTime,
    }));
  }, [fromTime, toTime]);
  
  
  // Create time options based on minUnit with AM/PM in Arabic
  const getTimeOptions = () => {
    const options = [];
    const displayOptions = [];
    const totalMinutesInDay = 24 * 60;
    
    for (let minutes = 0; minutes < totalMinutesInDay; minutes += minUnit) {
      const hours24 = Math.floor(minutes / 60);
      const mins = minutes % 60;
      
      // Convert to 12-hour format with Arabic AM/PM
      let hours12 = hours24 % 12;
      if (hours12 === 0) hours12 = 12;
      
      const amPm = hours24 < 12 ? 'ص' : 'م';
      
      // Format for display (12-hour with Arabic AM/PM)
      const displayString = `${hours12}:${String(mins).padStart(2, '0')} ${amPm}`;
      
      // Format for value (24-hour for backend)
      const timeString = `${String(hours24).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
      
      options.push(timeString);
      displayOptions.push(displayString);
    }
    
    return { options, displayOptions };
  };
  
  const { options, displayOptions } = getTimeOptions();
  
  // Handle time select changes
  const handleTimeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prevData => ({
      ...prevData,
      [name]: value
    }));
  };
  
  // Handle player selection from PlayerChooser
  const handlePlayerChange = (player: Player | undefined) => {
    if (player) {
      setFormData(prevData => ({
        ...prevData,
        name: player.name,
        phone: player.phone,
        playerId: player.id || ''
      }));
      
      // Clear phone error if a valid player is selected
      setPhoneError(null);
    } else {
      setFormData(prevData => ({
        ...prevData,
        name: '',
        phone: '',
        playerId: ''
      }));
    }
  };
  
  // Function to register a new player
  const registerNewPlayer = async (name: string, phone: string): Promise<string | null> => {
    setRegistrationStatus("جاري تسجيل اللاعب الجديد...");
    
    try {
      const phoneToSend = phone; // Format phone if needed
      
      console.log(`Registering new player: ${name}, ${phoneToSend}`);
      
      const response = await fetch('/api/add_user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          phone: phoneToSend, 
          name: name, 
          groupId: groupId 
        }),
      });

      const data = await response.json();
      console.log("Registration response:", data);
      
      if(response.status === 402) {
        setError("هذا الرقم مسجل بالفعل");
        setRegistrationStatus(null);
        return null;
      }
      
      if (!response.ok) {        
        setError(data.error || `فشل إضافة اللاعب. الحالة: ${response.status}`);
        setRegistrationStatus(null);
        return null;
      }

      setRegistrationStatus("تم تسجيل اللاعب بنجاح");
      
      // Return the ID of the newly registered player
      const playerId = data.id || data.userId || data.playerId;
      console.log(`Player registered with ID: ${playerId}`);
      return playerId || null;
    } catch (e: any) {
      console.error("Error registering player:", e);
      setError(e.message || "حدث خطأ غير متوقع أثناء تسجيل اللاعب.");
      setRegistrationStatus(null);
      return null;
    }
  };
  
  // Replace your current validateForm function with this:
  const validateForm = (): boolean => {
    setError(null);
    setPhoneError(null);
    
    // Check if player is selected (name and phone are required)
    if (!formData.name || formData.name.trim() === '') {
      setError('الاسم مطلوب');
      return false;
    }
    
    if (!formData.phone || formData.phone.trim() === '') {
      setPhoneError('رقم الهاتف مطلوب');
      return false;
    }
    
    // Fix: Check for undefined/null instead of falsy values
    // Since day can be 0 (Sunday), we need to check specifically for undefined/null
    if (formData.day === undefined || formData.day === null) {
      setError('الرجاء اختيار اليوم');
      return false;
    }
    
    if (!formData.from) {
      setError('الرجاء اختيار وقت البداية');
      return false;
    }
    
    if (!formData.to) {
      setError('الرجاء اختيار وقت النهاية');
      return false;
    }
    
    return true;
  };
  
  // Handle close modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    if (onClose) onClose();
  };
  
  // Add a slot after player registration
  const addStaticSlot = async (playerData: AppointmentData) => {
    try {
        console.log("Submitting data:", formData);
        const response = await fetch('/api/add_static_slot', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(formData),
        });

        if (!response.ok) {
          console.log(response)
          const errorData = await response.json().catch(() => null);
          throw new Error(errorData?.message || 'Failed to add static slot');
        }

        onSuccess();
        onClose();
      } catch (err) {
        console.error('Error adding static slot:', err);
        setError(err instanceof Error ? err.message : 'Failed to add static slot. Please try again.');
      } finally {
        setIsLoading(false);
      }
  };
  
  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form first
    if (!validateForm()) {
      return;
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      // Create a copy of form data to modify
      const submitData = {
        ...formData,
        currentDate: getCurrentDateTime()
      };
      
      // Check if we need to register a new player first
      if (formData.name && formData.phone && !formData.playerId) {
        console.log("New player needs to be registered first");
        
        const newPlayerId = await registerNewPlayer(formData.name, formData.phone);
        
        console.log(`Updating slot with new player ID: ${newPlayerId}`);
      }
      
      // Now add the slot with complete player information
      await addStaticSlot(submitData);
      console.log("Slot added successfully");
      
    } catch (err) {
      console.error("Error in handleSubmit:", err);
      // Error handling is done in the individual functions
    } finally {
      setIsLoading(false);
      setRegistrationStatus(null);
    }
  };
  
  
  // Get pre-filled date display format
  const getPreFilledDateDisplay = () => {
    if (!initialData?.day) return '';
    
    try {
      const [day, month, year] = initialData.day.split('-');
      const date = new Date(`${year}-${month}-${day}`);
      return date.toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    } catch (e) {
      return initialData.day;
    }
  };
  
  // Arabic day names for display
  const arabicDays = [
    'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'
  ];

  // Week options in Arabic
  const weekOptionLabels = {
    next: 'القادم',
    afterNext: 'بعد القادم',
    thirdNext: 'بعد بعد القادم'
  };

  return (
    <>
      {/* Button to open modal - only show if we're not controlling externally */}
      {!onClose && (
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-500 w-full hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
          dir="rtl"
        >
          إضافة موعد جديد
        </button>
      )}
      
      {/* Modal */}
      {isModalOpen && (
        <div className="fixed p-2 inset-0 bg-gray-600 bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-full max-h-[90vh] overflow-y-auto max-w-2xl" dir="rtl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">إضافة موعد جديد</h2>
              <button 
                onClick={handleCloseModal}
                className="text-gray-500 hover:text-gray-700"
              >
                &times;
              </button>
            </div>
            
            {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">{error}</div>}
            {registrationStatus && <div className="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded mb-4">{registrationStatus}</div>}
            
            <form onSubmit={handleSubmit} className=''>
              {/* Player selection with PlayerChooser */}
              <div className="mb-4">
                <PlayerChooser 
                  groupId={formData.groupId} 
                  onChange={handlePlayerChange}
                />
                {!formData.playerId && formData.name && formData.phone && (
                  <p className="text-amber-600 text-xs mt-1">
                    هذا اللاعب غير مسجل
                    * سيتم تسجيله تلقائيًا عند حجز الموعد
                  </p>
                )}
              </div>
              
              {/* Display pre-filled date information */}
              {initialData?.day && (
                <div className="mb-4">
                  <label className="block text-gray-700 text-sm font-bold mb-2">
                    اليوم
                  </label>
                  <div className="bg-gray-50 rounded p-3 text-gray-700">
                    {getPreFilledDateDisplay()}
                  </div>
                  {/* Hidden input to preserve the date value */}
                  <input type="hidden" name="day" value={formData.day} />
                </div>
              )}
              
              {/* Day Selection */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">اليوم</label>
                <div className="grid grid-cols-4 gap-2">
                  {[0, 1, 2, 3, 4, 5, 6].map((day) => (
                    <div 
                      key={day}
                      className={`p-2 rounded-md cursor-pointer transition text-center ${
                        selectedDay === day 
                          ? 'bg-[#1db954] text-white' 
                          : 'bg-white text-gray-700 hover:bg-indigo-100'
                      }`}
                      onClick={() => setSelectedDay(day)}
                    >
                      {arabicDays[day]}
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Week Selection */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">تاريخ البدء</label>
                <div className="flex flex-wrap gap-2">
                  {(Object.entries(weekOptionLabels) as [keyof typeof weekOptionLabels, string][]).map(([key, label]) => (
                    <div 
                      key={key}
                      className={`p-2 rounded-md cursor-pointer transition text-center flex-1 ${
                        weekOption === key 
                          ? 'bg-[#1db954] text-white' 
                          : 'bg-white text-gray-700 hover:bg-indigo-100'
                      }`}
                      onClick={() => setWeekOption(key)}
                    >
                      {arabicDays[selectedDay]} {label}
                    </div>
                  ))}
                </div>
                <div className="mt-2 text-sm text-[#1db954] bg-[#edfff3] p-2 rounded-md text-center">
                  سيتم الحجز في {arabicDays[selectedDay]} {weekOptionLabels[weekOption]}
                </div>
              </div>
              
              {/* From time selector - always editable */}
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="from">
                  من
                </label>
                <select
                  id="from"
                  name="from"
                  value={formData.from}
                  onChange={handleTimeChange}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  required
                >
                  <option value="">اختر وقت</option>
                  {options.map((timeValue, index) => (
                    <option key={timeValue} value={timeValue}>
                      {displayOptions[index]}
                    </option>
                  ))}
                </select>
              </div>

              
              
              {/* To time selector - always editable */}
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="to">
                  إلى
                </label>
                <select
                  id="to"
                  name="to"
                  value={formData.to}
                  onChange={handleTimeChange}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  required
                >
                  <option value="">اختر وقت</option>
                  {options.map((timeValue, index) => (
                    <option key={timeValue} value={timeValue}>
                      {displayOptions[index]}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="flex items-center justify-between">
                <button
                  type="submit"
                  className={`w-full bg-[#1db954] text-white py-2 px-4 rounded-md font-medium text-base transition-all duration-300 hover:bg-[#1ed760] disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                  disabled={isLoading}
                >
                  {isLoading ? 'جاري الإضافة...' : 'إضافة موعد'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default AddNewStaticSlot;