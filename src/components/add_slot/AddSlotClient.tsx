// src/components/AddSlotClient.tsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
// Remove Cookies import from here if UserAuthenticationFlow handles it all
// import Cookies from 'js-cookie'; 

import UserAuthenticationFlow, { AuthResult } from './UserAuthenticationFlow'; // Adjust path
import { CountryCode } from '../../types'; // Assuming types.ts

// Interfaces for AppointmentData, InitialData, AppointmentModalProps remain largely the same
// BUT AppointmentModalProps might not need some fields if UserAuth handles them (e.g. cookie check)
interface AppointmentData {
  name: string; // Will be set after auth
  phone: string; // Will be set after auth
  day: string;
  from: string;
  to: string;
  currentDate: string;
  tableId: string;
  groupId: number;
  isAdmin: boolean;
  needDeposit: boolean; // This will be calculated after auth
  depositType: string;  // From initialData
  depositStartCount: number; // From initialData
}

interface InitialData {
  day?: string;
  from?: string;
  to?: string;
  tableId: string;
  needDeposit: boolean; // Business rule: does this venue ever need deposits?
  depositType: string;  // "all" or "some"
  depositAmount: number;
  depositStartCount: number; // For "some" rule: cancel count threshold
  isPrivate: boolean;
}

interface AppointmentModalProps {
  groupId: number;
  minUnit?: number;
  initialData: InitialData;
  isOpen?: boolean;
  onClose?: () => void;
  onSuccess?: () => void;
  primary_color?: string;
  secondary_color?: string;
  isFullDay?: boolean;
}

// const PHONE_COOKIE_NAME = 'user_phone'; // Moved to UserAuthenticationFlow or use a different one
// const COOKIE_EXPIRY_DAYS = 1000;      // Moved

const AddSlotClient: React.FC<AppointmentModalProps> = ({
  groupId,
  minUnit = 60,
  initialData,
  isOpen = false,
  onClose,
  onSuccess,
  primary_color = null,
  secondary_color = null,
  isFullDay = false,
}) => {
  // Country codes data
   const countryCodesList: CountryCode[] = [ // Renamed to avoid conflict if `countryCodes` is used elsewhere
    { code: "+966", flag: "🇸🇦", name: "السعودية" },
    { code: "+971", flag: "🇦🇪", name: "الإمارات" },
    { code: "+20", flag: "🇪🇬", name: "مصر" },
    { code: "+962", flag: "🇯🇴", name: "الأردن" },
    // ... other countries
  ];

  const [modalMainStep, setModalMainStep] = useState<'auth' | 'booking' | 'payment' | 'manualPayment'>('auth');
  const [isModalOpen, setIsModalOpen] = useState(isOpen);
  const [isLoadingBooking, setIsLoadingBooking] = useState(false); // For booking/payment specific loading
  const [bookingError, setBookingError] = useState<string | null>(null); // For booking/payment specific errors
  
  const [paymentLink, setPaymentLink] = useState<string | null>(null);
  const [paymentDuration, setPaymentDuration] = useState<number | null>(null);

  const getCurrentDateTime = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
  };

  // Function to determine if a player needs to pay a deposit
  // This now uses player-specific data passed from AuthResult
  function calculatePlayerNeedDeposit(
    venueRequiresDeposit: boolean, // from initialData.needDeposit
    venueDepositRule: string,      // from initialData.depositType
    venueDepositStartCount: number,// from initialData.depositStartCount
    playerSpecificNeedDeposit: boolean | null, // from AuthResult.playerRawData
    playerCancelCount: number                  // from AuthResult.playerRawData
  ): boolean {
    if (!venueRequiresDeposit) return false; // If venue doesn't do deposits at all
    if (venueDepositRule === "all") return true;
    
    // For "some" rule:
    if (playerSpecificNeedDeposit !== null) { // Admin override for player
      return playerSpecificNeedDeposit;
    }
    return playerCancelCount > venueDepositStartCount;
  }

  const [formData, setFormData] = useState<Omit<AppointmentData, 'name' | 'phone' | 'needDeposit'>>({
    day: initialData?.day || '',
    from: isFullDay ? '20:00' : (initialData?.from || ''),
    to: isFullDay ? '21:00' : (initialData?.to || ''),
    currentDate: getCurrentDateTime(),
    tableId: initialData.tableId,
    groupId: groupId,
    isAdmin: false,
    // needDeposit will be calculated after auth
    depositType: initialData.depositType,
    depositStartCount: initialData.depositStartCount,
  });
  
  // To store authenticated user details temporarily before merging into full formData for submission
  const [authenticatedUser, setAuthenticatedUser] = useState<AuthResult | null>(null);


  useEffect(() => {
    setIsModalOpen(isOpen);
    if (isOpen) {
      // Reset to auth step if modal is re-opened, unless already authenticated in this session
      if (!authenticatedUser) {
        setModalMainStep('auth');
      }
       setBookingError(null); // Clear previous booking errors
    } else {
      // Optional: Reset auth state if modal is closed externally and we want a fresh start next time
      // setAuthenticatedUser(null);
      // setModalMainStep('auth');
    }
  }, [isOpen]);


  const handleAuthSuccess = (authResult: AuthResult) => {
    setAuthenticatedUser(authResult); // Store authenticated user details
    setModalMainStep('booking');
    setBookingError(null); // Clear any previous auth errors
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    // Reset state for next opening
    setAuthenticatedUser(null);
    setModalMainStep('auth'); 
    setBookingError(null);
    setPaymentLink(null);
    if (onClose) onClose();
  };

  const getTimeOptions = () => {
    const options = [];
    const displayOptions = [];
    const totalMinutesInDay = 24 * 60;
    for (let minutes = 0; minutes < totalMinutesInDay; minutes += minUnit) {
      const hours24 = Math.floor(minutes / 60);
      const mins = minutes % 60;
      let hours12 = hours24 % 12;
      if (hours12 === 0) hours12 = 12;
      const amPm = hours24 < 12 ? 'ص' : 'م';
      const displayString = `${hours12}:${String(mins).padStart(2, '0')} ${amPm}`;
      const timeString = `${String(hours24).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
      options.push(timeString);
      displayOptions.push(displayString);
    }
    return { options, displayOptions };
  };

  const { options, displayOptions } = getTimeOptions();

  const handleTimeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prevData => ({
      ...prevData,
      [name]: value,
    }));
  };

  const addSlot = async (fullFormData: AppointmentData) => {
    try {
      const response = await axios.post('/api/add_slot', fullFormData);
      if (response.status === 200) {
        if (response.data.needDeposit) {
          setPaymentLink(response.data.link);
          setPaymentDuration(response.data.duration);
          setModalMainStep('payment');
        } else {
          window.location.href = response.data.link; // Or handle success differently
          handleCloseModal(); // Close modal on success if no payment
          if (onSuccess) onSuccess();
        }
      } else {
        throw new Error(`Error adding slot: ${response.status} ${response.statusText}`);
      }
    } catch (err: any) {
      setBookingError(err.response?.data?.message || 'فشل في إضافة الموعد. يرجى المحاولة مرة أخرى.');
    }
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingError(null);

    if (!authenticatedUser) {
      setBookingError("خطأ: المستخدم غير مصادق عليه."); // Should not happen
      setModalMainStep('auth');
      return;
    }

    if (!formData.day) {
      setBookingError('الرجاء اختيار اليوم');
      return;
    }
    if (!isFullDay) {
      if (!formData.from) {
        setBookingError('الرجاء اختيار وقت البداية');
        return;
      }
      if (!formData.to) {
        setBookingError('الرجاء اختيار وقت النهاية');
        return;
      }
    }

    setIsLoadingBooking(true);

    const finalNeedDeposit = calculatePlayerNeedDeposit(
      initialData.needDeposit,
      initialData.depositType,
      initialData.depositStartCount,
      authenticatedUser.playerRawData.need_deposit,
      authenticatedUser.playerRawData.cancel_count
    );

    const fullFormData: AppointmentData = {
      ...formData,
      name: authenticatedUser.name,
      phone: authenticatedUser.phone,
      needDeposit: finalNeedDeposit,
      // depositType and depositStartCount are already in formData from initialData
    };

    try {
      await addSlot(fullFormData);
    } finally {
      setIsLoadingBooking(false);
    }
  };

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

  if (!isModalOpen && onClose) {
    return null;
  }

  return (
    <>
      {!onClose && ( // Show toggle button only if modal is self-managed
        <button
          onClick={() => setIsModalOpen(true)}
          style={{backgroundColor: primary_color ? primary_color : '#1db954'}}
          className={`w-full text-white py-2 px-4 rounded-md font-medium text-base transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg`}
          dir="rtl"
        >
          {isFullDay ? 'حجز يوم' : 'حجز موعد جديد'}
        </button>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex justify-center items-center z-50 p-4">
          <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md" dir="rtl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">
                {modalMainStep === 'auth' ? 'التحقق من الهوية' : (isFullDay ? 'حجز يوم' : 'حجز موعد جديد')}
              </h2>
              <button onClick={handleCloseModal} className="text-gray-500 hover:text-gray-700">
                ×
              </button>
            </div>

            {/* Error display specific to booking/payment steps */}
            {bookingError && (modalMainStep === 'booking' || modalMainStep === 'payment') && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                {bookingError}
              </div>
            )}

            {modalMainStep === 'auth' && (
              <UserAuthenticationFlow
                groupId={groupId}
                countryCodes={countryCodesList}
                initialIsPrivate={initialData.isPrivate}
                onAuthSuccess={handleAuthSuccess}
                onCloseRequest={handleCloseModal} // UserAuth can request modal close
                primary_color={primary_color}
              />
            )}

            {modalMainStep === 'booking' && authenticatedUser && (
              <form onSubmit={handleBookingSubmit}>
                 {calculatePlayerNeedDeposit( // Display deposit info based on authenticated user
                    initialData.needDeposit,
                    initialData.depositType,
                    initialData.depositStartCount,
                    authenticatedUser.playerRawData.need_deposit,
                    authenticatedUser.playerRawData.cancel_count
                  ) && initialData.depositType === "some" && initialData.depositAmount > 0 && (
                  <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded-lg mb-5 text-sm mt-2">
                    يتطلب دفع عربون {initialData.depositAmount} جنية للساعة
                  </div>
                )}
                 {initialData?.day && (
                  <div className="mb-4">
                    <label className="block text-gray-700 text-sm font-bold mb-2">اليوم</label>
                    <div className="bg-gray-50 rounded p-3 text-gray-700">{getPreFilledDateDisplay()}</div>
                    <input type="hidden" name="day" value={formData.day} />
                  </div>
                )}
                {!initialData?.day && (
                  <div className="mb-4">
                    <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="dayInput">اليوم</label>
                    <input
                      type="date"
                      id="dayInput"
                      name="day" // Make sure name attribute is set for controlled components if needed, or rely on onChange
                      value={formData.day ? `${formData.day.split('-')[2]}-${formData.day.split('-')[1]}-${formData.day.split('-')[0]}` : ''} // Convert DD-MM-YYYY to YYYY-MM-DD for input
                      onChange={(e) => {
                        if (e.target.value) {
                          const [year, month, day] = e.target.value.split('-');
                          setFormData(prev => ({ ...prev, day: `${day}-${month}-${year}` }));
                        } else {
                          setFormData(prev => ({ ...prev, day: '' }));
                        }
                      }}
                      className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                      required={!initialData?.day}
                    />
                  </div>
                )}
                {!isFullDay && (
                  <>
                    <div className="mb-4">
                      <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="from">من</label>
                      <select id="from" name="from" value={formData.from} onChange={handleTimeChange} className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" required>
                        <option value="">اختر وقت</option>
                        {options.map((timeValue, index) => (
                          <option key={timeValue} value={timeValue}>{displayOptions[index]}</option>
                        ))}
                      </select>
                    </div>
                    <div className="mb-4">
                      <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="to">إلى</label>
                      <select id="to" name="to" value={formData.to} onChange={handleTimeChange} className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" required>
                        <option value="">اختر وقت</option>
                        {options.map((timeValue, index) => (
                          <option key={timeValue} value={timeValue}>{displayOptions[index]}</option>
                        ))}
                      </select>
                    </div>
                  </>
                )}
                <button
                  type="submit"
                  style={{backgroundColor: primary_color ? primary_color : '#1db954'}}
                  className={`w-full text-white py-2 px-4 rounded-md font-medium text-base transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg`}
                  disabled={isLoadingBooking}
                >
                  {isLoadingBooking ? 'جاري الحجز...' : 'تأكيد الحجز'}
                </button>
              </form>
            )}

            {modalMainStep === 'payment' && paymentLink && (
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
                    style={{backgroundColor: primary_color ? primary_color : '#1db954'}}
                    className={`block w-full text-white py-3 px-4 rounded-md font-medium text-base transition-all duration-300 mb-4`}
                  >
                    انتقل إلى صفحة الدفع
                  </a>
                  <p className="text-sm text-gray-600 mb-4">
                    بعد إتمام عملية الدفع، سيتم تأكيد حجزك تلقائيًا. في حالة عدم الدفع خلال المدة سيتم الغاء الحجز تلقائيا.
                  </p>
                   {/* <button 
                        onClick={() => { // Optional: A way to manually confirm if payment was done out-of-band or if link opens new tab and user comes back
                            handleCloseModal();
                            if(onSuccess) onSuccess();
                        }}
                        className="text-sm text-gray-600 hover:text-gray-800 underline"
                    >
                        تم الدفع، أغلق النافذة
                    </button> */}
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