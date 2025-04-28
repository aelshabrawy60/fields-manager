import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';

// Define a type for country code data
interface CountryCode {
  code: string;
  flag: string;
  name: string;
}

// Interface for the appointment data
interface AppointmentData {
  name: string;
  phone: string;
  day: string;
  from: string;
  to: string;
  currentDate: string;
  tableId: string;
  groupId: number;
  isAdmin: boolean;
  needDeposit: boolean;
  depositType: string;
  depositStartCount: number;
  isManualDeposit: boolean
}

// Interface for initial data that can be passed to pre-fill the form
interface InitialData {
  day?: string;
  from?: string;
  to?: string;
  tableId: string;
  needDeposit: boolean;
  depositType: string;
  depositAmount: number;
  depositStartCount: number;
  isManualDeposit: boolean;
  manual_deposit_message?: string | null;
  isPrivate: boolean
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

const PHONE_COOKIE_NAME = 'user_phone';
const COOKIE_EXPIRY_DAYS = 1000;

const AddSlotClient: React.FC<AppointmentModalProps> = ({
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
  // Country codes data - focused on Middle Eastern countries
  const countryCodes: CountryCode[] = [
    { code: "+966", flag: "🇸🇦", name: "السعودية" },
    { code: "+971", flag: "🇦🇪", name: "الإمارات" },
    { code: "+20", flag: "🇪🇬", name: "مصر" },
    { code: "+962", flag: "🇯🇴", name: "الأردن" },
    { code: "+965", flag: "🇰🇼", name: "الكويت" },
    { code: "+973", flag: "🇧🇭", name: "البحرين" },
    { code: "+968", flag: "🇴🇲", name: "عمان" },
    { code: "+974", flag: "🇶🇦", name: "قطر" },
    { code: "+961", flag: "🇱🇧", name: "لبنان" },
    { code: "+963", flag: "🇸🇾", name: "سوريا" },
  ];

  const [step, setStep] = useState<'phone' | 'registration' | 'booking' | 'payment' | 'manualPayment'>('phone');
  const [isModalOpen, setIsModalOpen] = useState(isOpen);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedCountryCode, setSelectedCountryCode] = useState<CountryCode>(countryCodes[2]); // Default to Egypt
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [paymentLink, setPaymentLink] = useState<string | null>(null);
  const [paymentDuration, setPaymentDuration] = useState<number | null>(null);

  // Format current date as YYYY-MM-DD HH:MM:SS
  const getCurrentDateTime = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
  };

  function isPlayerNeedDeposit(playerNeedDeposit: boolean | null, player_cancel_count: number, depositRule: string, depositStartCount: number){

    if(depositRule == "all"){
      return true
    }
    if(playerNeedDeposit != null){
      if(playerNeedDeposit == true){
        return true
      }else{
        return false
      }
    }

    if(player_cancel_count > depositStartCount && depositRule == "some"){
      return true
    }
    return false
  }

  // State for form data
  const [formData, setFormData] = useState<AppointmentData>({
    name: '',
    phone: '',
    day: initialData?.day || '',
    from: isFullDay ? '20:00' : (initialData?.from || ''),
    to: isFullDay ? '21:00' : (initialData?.to || ''),
    currentDate: getCurrentDateTime(),
    tableId: initialData.tableId,
    groupId: groupId,
    isAdmin: false,
    needDeposit: initialData.needDeposit && initialData.depositType == "all",
    depositType: initialData.depositType,
    depositStartCount: initialData.depositStartCount,
    isManualDeposit: initialData.isManualDeposit
  });

  // Check for stored phone on mount
  useEffect(() => {
    const storedPhone = Cookies.get(PHONE_COOKIE_NAME);
    if (storedPhone) {
        // Split country code and phone number if stored phone includes country code
        const hasCountryCode = countryCodes.some(country => storedPhone.startsWith(country.code.substring(1)));
        if (!hasCountryCode) {
          setPhone(storedPhone);
          checkUserExists(storedPhone);
        } else {
          // Find the country code
          const countryCode = countryCodes.find(country => storedPhone.startsWith(country.code.substring(1)));
          if (countryCode) {
            setSelectedCountryCode(countryCode);
            setPhone(storedPhone.substring(countryCode.code.length - 1));
            checkUserExists(storedPhone.substring(countryCode.code.length - 1));
          }
        }
    }
  }, []);

  // Update modal state when isOpen prop changes
  useEffect(() => {
    setIsModalOpen(isOpen);
  }, [isOpen]);

  // Get the full phone number with country code
  const getFullPhoneNumber = (inputPhone: string = phone) => {
    if (!inputPhone) return "";
    return `${selectedCountryCode.code.substring(1)}${inputPhone.startsWith("0") ? inputPhone.substring(1) : inputPhone}`;
  };

  // Check if user exists with given phone number
  const checkUserExists = async (phoneNumber: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          groupId: groupId,
          phone: getFullPhoneNumber(phoneNumber)
        }),
      });
      
      const data = await response.json();
      
      if (response.status === 400 && data.message === "هذا المستخدم غير مسجل") {
        // User doesn't exist, move to registration
        if(initialData.isPrivate){
          
          alert("لايمكنك الحجز");
          return
        }
        setStep('registration');
        return;
      }

      if (!response.ok) {
        throw new Error(`خطأ في الاتصال! الحالة: ${response.status}`);
      }
      
      if (data.message) {
        // User exists, set their name and move to booking
        setFormData(prev => ({
          ...prev,
          needDeposit: initialData.needDeposit? isPlayerNeedDeposit(data.userData.need_deposit, data.userData.cancel_count, formData.depositType, formData.depositStartCount): false,
          name: data.message,
          phone: getFullPhoneNumber(phoneNumber)
        }));
        setStep('booking');
      // Store phone with country code (without +) in cookie
      Cookies.set(PHONE_COOKIE_NAME, getFullPhoneNumber(phoneNumber), { expires: COOKIE_EXPIRY_DAYS });
      } else {
        // User doesn't exist, move to registration
        setStep('registration');
      }
    } catch (e: any) {
      setError(e.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Register new user
  const registerUser = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/add_user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phone: getFullPhoneNumber(),
          name: name,
          groupId: groupId
        }),
      });

      if (response.status === 402) {
        throw new Error("هذا الرقم مسجل بالفعل");
      }

      if (!response.ok) {
        throw new Error(`فشل إضافة اللاعب. الحالة: ${response.status}`);
      }

      // Store phone with country code (without +) in cookie
      Cookies.set(PHONE_COOKIE_NAME, getFullPhoneNumber(), { expires: COOKIE_EXPIRY_DAYS });
      
      // Set form data and move to booking
      setFormData(prev => ({
        ...prev,
        needDeposit: initialData.needDeposit? isPlayerNeedDeposit(null, 0, formData.depositType, formData.depositStartCount) : false,
        name: name,
        phone: getFullPhoneNumber()
      }));
      setStep('booking');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle phone submit
  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone) {
      setError('رقم الهاتف مطلوب');
      return;
    }
    checkUserExists(phone);
  };

  // Handle registration submit
  const handleRegistrationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) {
      setError('الاسم مطلوب');
      return;
    }
    registerUser();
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

  // Add a slot
  const addSlot = async () => {
    try {
      
      const response = await axios.post('/api/add_slot', formData);
      
      if (response.status === 200) {
        // If deposit is needed, check for payment link in the response
        if (formData.needDeposit && response.data.message) {
          // Extract payment link from response message
          if(formData.isManualDeposit){
            setStep('manualPayment')
          }else{
            // auto deposit
            setPaymentLink(response.data.link);
            setPaymentDuration(response.data.duration)
            setStep('payment');
          }
          
        } else {
          // No deposit needed, close modal and trigger success callback
          setIsModalOpen(false);
          if (onSuccess) onSuccess();
        }
      } else {
        throw new Error(`Error adding slot: ${response.status} ${response.statusText}`);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'فشل في إضافة الموعد. يرجى المحاولة مرة أخرى.');
    }
  };

  // Handle booking submit
  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!formData.day) {
      setError('الرجاء اختيار اليوم');
      return;
    }

    if (!isFullDay) {
      if (!formData.from) {
        setError('الرجاء اختيار وقت البداية');
        return false;
      }
      
      if (!formData.to) {
        setError('الرجاء اختيار وقت النهاية');
        return false;
      }
    }

    setIsLoading(true);
    try {
      await addSlot();
    } finally {
      setIsLoading(false);
    }
  };

  // Handle completion after payment
  const handlePaymentCompletion = () => {
    setIsModalOpen(false);
    if (onSuccess) onSuccess();
  };

  // Handle close modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    if (onClose) onClose();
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
          {isFullDay ? 'حجز يوم' : 'حجز موعد جديد'}
        </button>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex justify-center items-center z-50 p-4">
          <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md" dir="rtl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">{isFullDay ? 'حجز يوم' : 'حجز موعد جديد'}</h2>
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

            {step === 'phone' && (
              <form onSubmit={handlePhoneSubmit}>
                <div className="mb-4">
                  <label htmlFor="phone" className="block text-sm font-medium mb-2">
                    رقم الهاتف
                  </label>
                  <div className="relative flex">
                    <input
                      id="phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="(بالانجيليزية) أدخل رقم الهاتف"
                      className="flex-grow p-3 py-2 border rounded-r-lg border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 text-left placeholder:text-right border-l-0"
                      disabled={isLoading}
                    />
                    <div className="relative">
                      <button
                        type="button"
                        className="flex items-center justify-center h-full px-3 border bg-white border-gray-300 rounded-l-lg"
                        onClick={() => setShowCountryDropdown(!showCountryDropdown)}
                        disabled={isLoading}
                      >
                        <span>{selectedCountryCode.code}</span>
                      </button>
                      
                      {showCountryDropdown && (
                        <div className="absolute z-50 left-0 w-[250px] mt-2 bg-white border border-gray-200 rounded-lg shadow-lg max-h-64 overflow-y-auto">
                          {countryCodes.map(country => (
                            <div 
                              key={country.code}
                              className="p-3 hover:bg-blue-50 cursor-pointer border-b border-gray-100 last:border-b-0 flex items-center transition-colors duration-150"
                              onClick={() => {
                                setSelectedCountryCode(country);
                                setShowCountryDropdown(false);
                              }}
                            >
                              <span className="mr-2">{country.flag}</span>
                              <span className="mr-2">{country.code}</span>
                              <span className="text-gray-600">{country.name}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  type="submit"
                  style={{backgroundColor: primary_color? primary_color : '#1db954'}}
                  className={`w-full text-white py-2 px-4 rounded-md font-medium text-base transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg`}
                  disabled={isLoading}
                >
                  {isLoading ? 'جاري التحقق...' : 'متابعة'}
                </button>
              </form>
            )}

            {step === 'registration' && (
              <form onSubmit={handleRegistrationSubmit}>
                <div className="mb-4">
                  <label htmlFor="name" className="block text-sm font-medium mb-2">
                    الاسم
                  </label>
                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="أدخل اسمك"
                    className="w-full p-3 py-2 border rounded-lg border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                    disabled={isLoading}
                  />
                </div>
                <button
                  type="submit"
                  style={{backgroundColor: primary_color? primary_color : '#1db954'}}
                  className={`w-full text-white py-2 px-4 rounded-md font-medium text-base transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg`}
                  disabled={isLoading}
                >
                  {isLoading ? 'جاري التسجيل...' : 'تسجيل'}
                </button>
              </form>
            )}

            {step === 'booking' && (
              <form onSubmit={handleBookingSubmit}>
                {formData.needDeposit && formData.depositType == "some" ? (
                  <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded-lg mb-5 text-sm mt-2">
                    يتطلب دفع عربون {initialData.depositAmount} جنية للساعة
                  </div>
                ) : null}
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

                {/* Only show time selectors if not in full day mode */}
              {!isFullDay && (
                <>
                  {/* From time selector */}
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
                  
                  {/* To time selector */}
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
                </>
              )}

                <button
                  type="submit"
                  style={{backgroundColor: primary_color? primary_color : '#1db954'}}
                  className={`w-full text-white py-2 px-4 rounded-md font-medium text-base transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg`}
                  disabled={isLoading}
                >
                  {isLoading ? 'جاري الحجز...' : 'تأكيد الحجز'}
                </button>
              </form>
            )}

            {step === 'payment' && paymentLink && (
              <div className="text-center">
                <div className="mb-6">
                  <h3 className="text-lg font-bold mb-2">مطلوب دفع عربون</h3>
                  <p className="text-gray-700 mb-4">
                     تم إضافة الحجز بنجاح، ولكن يجب دفع العربون لتأكيد الحجز خلال مدة اقصاها {paymentDuration} دقيقة.
                  </p>
                  
                  <div className="bg-yellow-50 border border-yellow-300 rounded-md p-4 mb-4">
                    <p className="text-yellow-800">
                      يرجى الضغط على الرابط أدناه لدفع العربون وتأكيد الحجز
                    </p>
                  </div>
                  
                  <a 
                    href={paymentLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{backgroundColor: primary_color? primary_color : '#1db954'}}
                    className={`block w-full text-white py-3 px-4 rounded-md font-medium text-base transition-all duration-300 mb-4`}
                  >
                    انتقل إلى صفحة الدفع
                  </a>
                  
                  <p className="text-sm text-gray-600 mb-4">
                    بعد إتمام عملية الدفع، سيتم تأكيد حجزك تلقائيًا
                  </p>

                  <p className="text-sm text-gray-600 mb-4">
                    في حالة عدم الدفع خلال المدة سيتم الغاء الحجز تلقائيا
                  </p>

                </div>
              </div>
            )}

            {step === 'manualPayment' && (
              <div className="text-center">
                <div className="mb-6">
                  <h3 className="text-lg font-bold mb-2">مطلوب دفع عربون</h3>
                  <p className="text-gray-700 mb-4 text-right">
                    {initialData.manual_deposit_message}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default AddSlotClient;