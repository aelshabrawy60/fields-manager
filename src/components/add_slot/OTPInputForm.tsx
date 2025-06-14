// src/components/OTPInputForm.tsx
import React, { useState, useEffect } from 'react';

interface OTPInputFormProps {
  otp: string;
  onOtpChange: (otp: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onResend: () => void;
  isLoading: boolean;
  primary_color?: string | null;
  phoneNumber: string;
  isExistingUser: boolean;
}

const OTPInputForm: React.FC<OTPInputFormProps> = ({
  otp,
  onOtpChange,
  onSubmit,
  onResend,
  isLoading,
  primary_color = '#3b82f6',
  phoneNumber,
  isExistingUser
}) => {
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (resendCooldown > 0) {
      interval = setInterval(() => {
        setResendCooldown(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendCooldown]);

  const handleResend = () => {
    if (resendCooldown === 0) {
      setResendCooldown(60); // 60 second cooldown
      onResend();
    }
  };

  const handleOtpInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, ''); // Only allow digits
    if (value.length <= 4) {
      onOtpChange(value);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          تحقق من رقم الهاتف
        </h2>
        <p className="text-gray-600">
          تم إرسال رمز التحقق إلى
        </p>
        <p className="text-lg font-semibold text-gray-900 mt-1">
          {phoneNumber}
        </p>
        {isExistingUser && (
          <p className="text-sm text-green-600 mt-2">
            ✓ تم العثور على حسابك
          </p>
        )}
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="otp" className="block text-sm font-medium text-gray-700 mb-2">
            رمز التحقق
          </label>
          <input
            type="text"
            id="otp"
            value={otp}
            onChange={handleOtpInput}
            className="w-full px-4 py-3 text-center text-2xl font-mono border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent tracking-widest"
            placeholder="1234"
            maxLength={4}
            disabled={isLoading}
            style={{
              '--tw-ring-color': primary_color,
            } as React.CSSProperties}
          />
        </div>

        <button
          type="submit"
          disabled={isLoading || otp.length !== 4}
          className="w-full py-3 px-4 rounded-lg text-white font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          style={{
            backgroundColor: primary_color || '#3b82f6',
            opacity: (isLoading || otp.length !== 4) ? 0.5 : 1
          }}
        >
          {isLoading ? (
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
              جاري التحقق...
            </div>
          ) : isExistingUser ? (
            'تسجيل الدخول'
          ) : (
            'تحقق من الرمز'
          )}
        </button>

        <div className="text-center">
          <p className="text-sm text-gray-600 mb-2">
            لم تستلم الرمز؟
          </p>
          <button
            type="button"
            onClick={handleResend}
            disabled={resendCooldown > 0 || isLoading}
            className="text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              color: resendCooldown > 0 ? '#6b7280' : primary_color || '#3b82f6'
            }}
          >
            {resendCooldown > 0 ? (
              `إعادة الإرسال خلال ${resendCooldown} ثانية`
            ) : (
              'إعادة إرسال الرمز'
            )}
          </button>
        </div>
      </form>

      <div className="mt-6 text-xs text-gray-500 text-center">
        <p>
          قد تستغرق الرسالة حتى دقيقتين للوصول
        </p>
        <p>
          تحقق من رسائل SMS أو WhatsApp
        </p>
      </div>
    </div>
  );
};

export default OTPInputForm;