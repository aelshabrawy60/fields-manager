"use client"
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { createClient } from '@/utils/supabase/client';
import FieldSelector from '../FieldSelector';

interface fieldsData{
  id: string,
  name: string,
  workingFrom: string,
  workingTo: string
  min_unit: number
  deposit_rule: string
  book_type: string,
  is_parent?: boolean
}

// Interface for the appointment data
interface AppointmentData {
  slotId: number,
  phone: string;
  newDay: string ;
  newFrom: string;
  newTo: string;
  currentDate: string;
  newFieldId: string;
  groupId: number;
  isAdmin: boolean;
}

// Interface for initial data that can be passed to pre-fill the form
interface InitialData {
  slotId: number,
  phone: string;
  day?: string;
  from?: string;
  to?: string;
  tableId: string;
}

// Interface for component props
interface AppointmentModalProps {
  groupId: number;
  minUnit?: number; // Time increment in minutes
  initialData: InitialData; // Optional pre-filled data
  isOpen?: boolean; // Control modal visibility externally
  onClose?: () => void; // Callback when modal is closed
  onSuccess?: () => void; // Callback when appointment is successfully added
  primary_color?: string;
  secondary_color?: string;
  isFullDay?: boolean
}

const EditSlotClient: React.FC<AppointmentModalProps> = ({
  groupId,
  minUnit = 60,
  initialData,
  isOpen = false,
  onClose,
  onSuccess,
  primary_color = null,
  secondary_color = null,
  isFullDay = false
}) => {

  const [isModalOpen, setIsModalOpen] = useState(isOpen);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldsData, setFieldsData] = useState<fieldsData[]>([])
  const [isLoadingFields, setIsLoadingFields] = useState<boolean>(true)
  const supabase = createClient();
  
  // Format current date as YYYY-MM-DD HH:MM:SS
  const getCurrentDateTime = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
  };

  // State for form data
  const [formData, setFormData] = useState<AppointmentData>({
    slotId: initialData?.slotId,
    phone: initialData?.phone || '',
    newDay: initialData?.day?.split("-").reverse().join("-") || '',
    newFrom: isFullDay ? '20:00' : (initialData?.from || ''),
    newTo: isFullDay ? '21:00' : (initialData?.to || ''),
    currentDate: getCurrentDateTime(),
    newFieldId: initialData.tableId,
    groupId: groupId,
    isAdmin: false,
  });

  // Update modal state when isOpen prop changes
  useEffect(() => {
    setIsModalOpen(isOpen);
  }, [isOpen]);

  // Fetch fields data on component mount
  useEffect(() => {
    fetchFieldsData(groupId);
  }, [groupId]);

  async function fetchFieldsData(groupId: number) {
    try {
      setIsLoadingFields(true)
      const {data, error} = await supabase
        .from("Fields")
        .select("*")
        .eq("group_id", groupId)
        .eq("type", "separate")
        .order('id', { ascending: true }) // Sort by id in ascending order
      
      if (error) {
        throw error;
      }
  
      const mappedData = (data || []).map(field => ({
        id: field.id,
        name: field.name,
        workingFrom: field.working_from,
        workingTo: field.working_to,
        min_unit: field.min_unit,
        deposit_rule: field.deposit_rule,
        book_type: field.book_type,
        is_parent: field.is_parent
      }))
  
      console.log("mapped data", mappedData)
      setFieldsData(mappedData)
      
      // Set the initial fieldId to the first field's id if available and not already set
      if (mappedData.length > 0 && !initialData.tableId) {
        setFormData(prevData => ({
          ...prevData,
          newFieldId: mappedData[0].id
        }));
      }
      setIsLoadingFields(false)
    } catch (err) {
      console.log(err)
      console.error('Error fetching fields data:', err)
      setFieldsData([])
      setIsLoadingFields(false)
    }
  }

  // Handle field change
  const handleFieldChange = (fieldId: string) => {
    setFormData(prevData => ({
      ...prevData,
      newFieldId: fieldId
    }));
  };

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

  // Edit a slot
  const editSlot = async () => {
    try {
      const response = await axios.post('/api/edit', formData);
      
      if (response.status === 200) {
        // Check if there's a redirect link in the response
        window.location.reload()
        setIsModalOpen(false);
        if (onSuccess) onSuccess();
      } else {
        throw new Error(`خطأ في تعديل الحجز: ${response.status} ${response.statusText}`);
      }
    } catch (err: any) {
      console.error('Edit slot error:', err);
      setError(err.response?.data?.message || 'فشل في تعديل الموعد. يرجى المحاولة مرة أخرى.');
    }
  };

  // Handle booking submit
  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validate required fields
    if (!formData.phone) {
      setError('الرجاء إدخال رقم الهاتف');
      return;
    }

    if (!formData.newDay) {
      setError('الرجاء اختيار اليوم');
      return;
    }

    if (!formData.newFieldId) {
      setError('الرجاء اختيار الملعب');
      return;
    }

    if (!isFullDay) {
      if (!formData.newFrom) {
        setError('الرجاء اختيار وقت البداية');
        return;
      }
      
      if (!formData.newTo) {
        setError('الرجاء اختيار وقت النهاية');
        return;
      }

      // Validate that end time is after start time
      if (formData.newFrom >= formData.newTo) {
        setError('وقت النهاية يجب أن يكون بعد وقت البداية');
        return;
      }
    }

    setIsLoading(true);
    try {
      await editSlot();
    } finally {
      setIsLoading(false);
    }
  };

  // Handle close modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    if (onClose) onClose();
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value; // YYYY-MM-DD
    if (inputValue) {
      const [year, month, day] = inputValue.split("-");
      const formattedDate = `${day}-${month}-${year}`; // DD-MM-YYYY
      setFormData(prev => ({ ...prev, newDay: formattedDate }));
    }
  };

  const getDateInputValue = () => {
    const dateParts = formData.newDay.split("-");
    console.log(formData.newDay);
    
    // Check if it's already in YYYY-MM-DD format
    if (dateParts[0].length === 4) {
      // Year is first, already in correct format
      return formData.newDay;
    } else {
      // Assume DD-MM-YYYY format, convert to YYYY-MM-DD
      const [day, month, year] = dateParts;
      return `${year}-${month}-${day}`;
    }
  };



  // If modal is closed and we're controlling externally, don't render
  if (!isModalOpen && onClose) {
    return null;
  }

  return (
    <>
      {/* Button to open modal - only show if we're not controlling externally */}
      {!onClose && (
        <button
          onClick={() => setIsModalOpen(true)}
          style={{backgroundColor: primary_color? primary_color : '#1db954'}}
          className={`w-full text-white py-2 px-4 rounded-md font-medium text-base transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg`}
          dir="rtl"
        >
          {isFullDay ? 'حجز يوم' : 'تعديل الحجز'}
        </button>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex justify-center items-center z-50 p-4">
          <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md" dir="rtl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">{isFullDay ? 'حجز يوم' : 'تعديل الحجز'}</h2>
              <button
                onClick={handleCloseModal}
                className="text-gray-500 hover:text-gray-700"
              >
                &times;
              </button>
            </div>

            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                {error}
              </div>
            )}

            {isLoadingFields ? (
              <div className="text-center py-4">جاري تحميل الملاعب...</div>
            ) : (
              <form onSubmit={handleBookingSubmit}>
                <FieldSelector 
                  fields={fieldsData} 
                  selectedFieldId={formData.newFieldId} 
                  onChange={handleFieldChange}
                />

                <div className="mb-4">
                  <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="dayInput">
                    اليوم
                  </label>
                  <input
                    type="date"
                    id="dayInput"
                    value={getDateInputValue()}
                    onChange={handleDateChange}
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  />
                </div>

                {/* Only show time selectors if not in full day mode */}
                {!isFullDay && (
                  <>
                    {/* From time selector */}
                    <div className="mb-4">
                      <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="newFrom">
                        من
                      </label>
                      <select
                        id="newFrom"
                        name="newFrom"
                        value={formData.newFrom}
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
                    
                    {/* To time selector */}
                    <div className="mb-4">
                      <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="newTo">
                        إلى
                      </label>
                      <select
                        id="newTo"
                        name="newTo"
                        value={formData.newTo}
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
                  </>
                )}

                <button
                  type="submit"
                  style={{backgroundColor: primary_color? primary_color : '#1db954'}}
                  className={`w-full text-white py-2 px-4 rounded-md font-medium text-base transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg`}
                  disabled={isLoading || isLoadingFields}
                >
                  {isLoading ? 'جاري التعديل...' : 'تعديل الحجز'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default EditSlotClient;


