import React, { useState, useEffect } from 'react';
import axios from 'axios';
import PhoneInput from 'react-phone-number-input';
import 'react-phone-number-input/style.css';
import { isPossiblePhoneNumber, isValidPhoneNumber } from 'libphonenumber-js';

// Interface for the appointment data
interface AppointmentData {
  name: string;
  phone: string;
  day: string;
  from: string;
  to: string;
  currentDate: string;
  tableId: string;
  groupId: string;
  isAdmin: boolean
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
  minUnit?: number; // Time increment in minutes
  initialData?: InitialData; // Optional pre-filled data
  isOpen?: boolean; // Control modal visibility externally
  onClose?: () => void; // Callback when modal is closed
  onSuccess?: () => void; // Callback when appointment is successfully added
}

const AppointmentModal: React.FC<AppointmentModalProps> = ({ 
  minUnit = 15,
  initialData,
  isOpen = false,
  onClose,
  onSuccess
}) => {
  const [isModalOpen, setIsModalOpen] = useState(isOpen);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  
  // Format current date as YYYY-MM-DD HH:MM:SS
  const getCurrentDateTime = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
  };
  
  // State for form data
  const [formData, setFormData] = useState<AppointmentData>({
    name: '',
    phone: '',
    day: initialData?.day || '',
    from: initialData?.from || '',
    to: initialData?.to || '',
    currentDate: getCurrentDateTime(),
    tableId: initialData?.tableId || '1',
    groupId: '1',
    isAdmin: true
  });
  
  // Update modal state when isOpen prop changes
  useEffect(() => {
    setIsModalOpen(isOpen);
  }, [isOpen]);
  
  // Update form data when initialData changes
  useEffect(() => {
    if (initialData) {
      setFormData(prev => ({
        ...prev,
        day: initialData.day || prev.day,
        from: initialData.from || prev.from,
        to: initialData.to || prev.to,
        tableId: initialData.tableId || prev.tableId,
      }));
    }
  }, [initialData]);
  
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
  
  // Handle regular input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prevData => ({
      ...prevData,
      [name]: value
    }));
  };
  
  // Handle time select changes
  const handleTimeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prevData => ({
      ...prevData,
      [name]: value
    }));
  };
  
  // Handle phone input change
  const handlePhoneChange = (value: string | undefined) => {
    setFormData(prevData => ({
      ...prevData,
      phone: value || ''
    }));
    
    setPhoneError(null);
    
    // Validate phone only if there's a value
    if (value) {
      if (!isPossiblePhoneNumber(value)) {
        setPhoneError('رقم هاتف غير صالح');
      } else if (!isValidPhoneNumber(value)) {
        setPhoneError('رقم الهاتف غير صالح للبلد المحدد');
      }
    }
  };
  
  // Validate form before submission
  const validateForm = (): boolean => {
    // Check if phone is valid
    if (!formData.phone) {
      setPhoneError('رقم الهاتف مطلوب');
      return false;
    }
    
    if (!isPossiblePhoneNumber(formData.phone)) {
      setPhoneError('رقم هاتف غير صالح');
      return false;
    }
    
    if (!isValidPhoneNumber(formData.phone)) {
      setPhoneError('رقم الهاتف غير صالح للبلد المحدد');
      return false;
    }
    
    return true;
  };
  
  // Handle close modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    if (onClose) onClose();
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
      // Update current date before submission
      const submitData = {
        ...formData,
        currentDate: getCurrentDateTime()
      };
      
      // Make API call
      console.log(submitData);
      const response = await axios.post('api/add_slot', submitData);
      
      if (response.status === 200) {
        setIsModalOpen(false);
        setFormData({
          name: '',
          phone: '',
          day: '',
          from: '',
          to: '',
          currentDate: getCurrentDateTime(),
          tableId: '1',
          groupId: '1',
          isAdmin: true
        });
        
        // Call success callback if provided
        if (onSuccess) onSuccess();
      }
    } catch (err) {
      setError('فشل في إضافة الموعد. يرجى المحاولة مرة أخرى.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };
  
  // If modal is closed and we're controlling externally, don't render
  if (!isModalOpen && onClose) {
    return null;
  }
  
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
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md" dir="rtl">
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
            
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="name">
                  الاسم
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  required
                  dir="rtl" 
                  placeholder="الاسم الكامل"
                />
              </div>
              
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="phone">
                  رقم الهاتف
                </label>
                <PhoneInput
                  international
                  defaultCountry="EG"
                  value={formData.phone}
                  onChange={handlePhoneChange}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  required
                />
                {phoneError && (
                  <p className="text-red-500 text-xs italic mt-1">{phoneError}</p>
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
              
              {/* Only show day selector if not pre-filled */}
              {!initialData?.day && (
                <div className="mb-4">
                  <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="dayInput">
                    اليوم
                  </label>
                  <input
                    type="date"
                    id="dayInput"
                    onChange={(e) => {
                      if (e.target.value) {
                        // Convert from YYYY-MM-DD to DD-MM-YYYY
                        const [year, month, day] = e.target.value.split('-');
                        const formattedDate = `${day}-${month}-${year}`;
                        setFormData(prevData => ({
                          ...prevData,
                          day: formattedDate
                        }));
                      }
                    }}
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    required={!initialData?.day}
                  />
                </div>
              )}
              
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
                    <option key={`from-${timeValue}`} value={timeValue}>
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
                    <option key={`to-${timeValue}`} value={timeValue}>
                      {displayOptions[index]}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isLoading || !!phoneError}
                  className={`bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline ${(isLoading || !!phoneError) ? 'opacity-50 cursor-not-allowed' : ''}`}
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

export default AppointmentModal;