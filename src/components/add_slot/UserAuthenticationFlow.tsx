// src/components/UserAuthenticationFlow.tsx
import React, { useState, useEffect } from 'react';
import Cookies from 'js-cookie';
import PhoneInputForm from './PhoneInputForm'; // Adjust path as needed
import NameInputForm from './NameInputForm';   // Adjust path as needed
import OTPInputForm from './OTPInputForm';     // New component for OTP input
import { CountryCode } from '../../types'; // Assuming types.ts is in src/types.ts

const PHONE_COOKIE_NAME = 'user_phone'; // Use a distinct cookie name if needed
const COOKIE_EXPIRY_DAYS = 1000;

export interface AuthResult {
  name: string;
  phone: string; // Full phone number
  // Data needed for deposit calculation by the parent
  playerRawData: { 
    need_deposit: boolean | null;
    cancel_count: number;
  };
}

interface UserAuthenticationFlowProps {
  groupId: number;
  countryCodes: CountryCode[];
  initialIsPrivate: boolean;
  onAuthSuccess: (authResult: AuthResult) => void;
  onCloseRequest: () => void; // For closing the modal
  primary_color?: string | null;
}

const UserAuthenticationFlow: React.FC<UserAuthenticationFlowProps> = ({
  groupId,
  countryCodes,
  initialIsPrivate,
  onAuthSuccess,
  onCloseRequest,
  primary_color,
}) => {
  const [authStep, setAuthStep] = useState<'phone' | 'otp' | 'registration' | 'loading'>('loading');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedCountryCode, setSelectedCountryCode] = useState<CountryCode>(
    countryCodes.find(c => c.code === "+20") || countryCodes[0] // Default to Egypt or first
  );
  const [phone, setPhone] = useState(''); // Just the number part
  const [name, setName] = useState('');
  const [otp, setOtp] = useState('');
  const [otpId, setOtpId] = useState<string | null>(null);

  const getFullPhoneNumber = (inputPhone: string = phone, country: CountryCode = selectedCountryCode) => {
    if (!inputPhone) return "";
    return `${country.code.substring(1)}${inputPhone.startsWith("0") ? inputPhone.substring(1) : inputPhone}`;
  };

  // Parse phone from cookie and extract country code and phone number
  const parsePhoneFromCookie = (fullPhone: string) => {
    const country = countryCodes.find(c => fullPhone.startsWith(c.code.substring(1)));
    if (country) {
      const phoneNumberPart = fullPhone.substring(country.code.length - 1);
      return { country, phoneNumber: phoneNumberPart };
    }
    return null;
  };

  useEffect(() => {
    // Check for existing phone in cookies
    const storedPhone = Cookies.get(PHONE_COOKIE_NAME);
    
    if (storedPhone) {
      // Phone found in cookies - skip OTP verification
      const parsedPhone = parsePhoneFromCookie(storedPhone);
      if (parsedPhone) {
        setSelectedCountryCode(parsedPhone.country);
        setPhone(parsedPhone.phoneNumber);
        // Skip OTP and go directly to check if user exists
        checkUserExists(parsedPhone.phoneNumber, parsedPhone.country, true);
      } else {
        // Invalid phone format in cookie, start fresh
        setAuthStep('phone');
      }
    } else {
      // No phone in cookies - start with phone input
      setAuthStep('phone');
    }
  }, []); // Run only on mount

  const sendOTP = async (phoneNumber: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/verify/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: phoneNumber }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setOtpId(data.otpId);
        setAuthStep('otp');
      } else if (response.status === 422) {
        // 422 means error happen while sending the OTP
        
        // Save phone to cookies
        const fullNumber = getFullPhoneNumber();
        Cookies.set(PHONE_COOKIE_NAME, fullNumber, { expires: COOKIE_EXPIRY_DAYS });
        
        // Skip OTP and go directly to check if user exists
        await checkUserExists(phone, selectedCountryCode, false);
      } else {
        throw new Error(data.message || 'فشل في إرسال رمز التحقق');
      }
    } catch (e: any) {
      setError(e.message || 'فشل في إرسال رمز التحقق');
    } finally {
      setIsLoading(false);
    }
  };

  const verifyOTP = async () => {
    if (!otpId || !otp) {
      setError('رمز التحقق مطلوب');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/verify/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ otpId, otp }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // OTP verified successfully - save phone to cookies
        const fullNumber = getFullPhoneNumber();
        Cookies.set(PHONE_COOKIE_NAME, fullNumber, { expires: COOKIE_EXPIRY_DAYS });
        
        // Now check if user exists
        await checkUserExists(phone, selectedCountryCode, false);
      } else {
        throw new Error(data.message || 'رمز التحقق غير صحيح');
      }
    } catch (e: any) {
      setError(e.message || 'فشل في التحقق من الرمز');
    } finally {
      setIsLoading(false);
    }
  };

  const checkUserExists = async (
    phoneNumberToCheck: string, 
    countryForCheck: CountryCode, 
    fromCookie: boolean = false
  ) => {
    setIsLoading(true);
    setError(null);
    const fullNumber = getFullPhoneNumber(phoneNumberToCheck, countryForCheck);

    try {
      const response = await fetch('/api/user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ groupId: groupId, phone: fullNumber }),
      });
      
      const data = await response.json();

      if (response.status === 400 && data.message === "هذا المستخدم غير مسجل") {
        // User doesn't exist
        if (initialIsPrivate) {
          alert("لايمكنك الحجز");
          onCloseRequest();
          return;
        }
        
        // User doesn't exist - go to registration (name input)
        setAuthStep('registration');
        return;
      }

      if (response.status !== 200 || !data.message) {
        throw new Error(data.message || `خطأ في الاتصال! الحالة: ${response.status}`);
      }

      // User exists - authenticate directly
      if (!fromCookie) {
        // If not from cookie, save phone to cookies
        Cookies.set(PHONE_COOKIE_NAME, fullNumber, { expires: COOKIE_EXPIRY_DAYS });
      }
      
      onAuthSuccess({
        name: data.message,
        phone: fullNumber,
        playerRawData: {
          need_deposit: data.userData?.need_deposit,
          cancel_count: data.userData?.cancel_count,
        }
      });

    } catch (e: any) {
      setError(e.message || 'فشل التحقق من المستخدم.');
    } finally {
      setIsLoading(false);
    }
  };

  const registerUser = async () => {
    setIsLoading(true);
    setError(null);
    const fullNumber = getFullPhoneNumber();
    
    try {
      const response = await fetch('/api/add_user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: fullNumber, name: name, groupId: groupId }),
      });

      if (response.status === 402) throw new Error("هذا الرقم مسجل بالفعل");
      if (!response.ok) throw new Error(`فشل إضافة اللاعب. الحالة: ${response.status}`);
      
      // User registered successfully
      onAuthSuccess({
        name: name,
        phone: fullNumber,
        playerRawData: {
          need_deposit: null,
          cancel_count: 0,
        }
      });
    } catch (e: any) {
      setError(e.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone) {
      setError('رقم الهاتف مطلوب');
      return;
    }
    // Send OTP for phone verification
    const fullNumber = getFullPhoneNumber();
    sendOTP(fullNumber);
  };

  const handleOTPSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    verifyOTP();
  };

  const handleRegistrationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) {
      setError('الاسم مطلوب');
      return;
    }
    registerUser();
  };

  const handleResendOTP = () => {
    const fullNumber = getFullPhoneNumber();
    sendOTP(fullNumber);
  };

  // Show loading while checking cookies
  if (authStep === 'loading') {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-2"></div>
          <p>جاري التحقق...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {authStep === 'phone' && (
        <PhoneInputForm
          phone={phone}
          onPhoneChange={setPhone}
          selectedCountryCode={selectedCountryCode}
          onCountryCodeChange={setSelectedCountryCode}
          countryCodes={countryCodes}
          onSubmit={handlePhoneSubmit}
          isLoading={isLoading}
          primary_color={primary_color}
        />
      )}

      {authStep === 'otp' && (
        <OTPInputForm
          otp={otp}
          onOtpChange={setOtp}
          onSubmit={handleOTPSubmit}
          onResend={handleResendOTP}
          isLoading={isLoading}
          primary_color={primary_color}
          phoneNumber={getFullPhoneNumber()}
          isExistingUser={false} // We don't know yet until OTP is verified
        />
      )}

      {authStep === 'registration' && (
        <NameInputForm
          name={name}
          onNameChange={setName}
          onSubmit={handleRegistrationSubmit}
          isLoading={isLoading}
          primary_color={primary_color}
        />
      )}
    </>
  );
};

export default UserAuthenticationFlow;