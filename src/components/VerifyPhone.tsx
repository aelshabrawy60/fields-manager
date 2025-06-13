'use client';
import { useState, ChangeEvent } from 'react';

type Step = 'phone' | 'code' | 'verified';

interface SendCodeResponse {
  success: boolean;
  verificationId?: string;
  error?: string;
}

interface VerifyCodeResponse {
  success: boolean;
  verified: boolean;
  error?: string;
}

interface ResendCodeResponse {
  message?: string;
  error?: string;
}

export default function VerifyPhone() {
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [verificationId, setVerificationId] = useState<string>('');
  const [code, setCode] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [message, setMessage] = useState<string>('');
  const [step, setStep] = useState<Step>('phone');

  const sendCode = async () => {
    setLoading(true);
    setMessage('');

    try {
      const response = await fetch('/api/verify/send-code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phoneNumber,
          options: {
            locale: 'en-US',
            timeout: 300, // 5 minutes
          },
        }),
      });

      const data: SendCodeResponse = await response.json();

      if (data.success && data.verificationId) {
        setVerificationId(data.verificationId);
        setStep('code');
        setMessage('Verification code sent! Check WhatsApp or SMS.');
      } else {
        setMessage(data.error || 'Failed to send code');
      }
    } catch {
      setMessage('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const verifyCode = async () => {
    setLoading(true);
    setMessage('');

    try {
      const response = await fetch('/api/verify/verify-code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          verificationId,
          code,
        }),
      });

      const data: VerifyCodeResponse = await response.json();

      if (data.success && data.verified) {
        setStep('verified');
        setMessage('Phone number verified successfully!');
      } else {
        setMessage(data.error || 'Invalid code');
      }
    } catch {
      setMessage('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const resendCode = async () => {
    setLoading(true);

    try {
      const response = await fetch('/api/verify/resend-code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ verificationId }),
      });

      const data: ResendCodeResponse = await response.json();
      setMessage(data.message || data.error || 'Failed to resend code');
    } catch {
      setMessage('Failed to resend code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto p-6">
      <h2 className="text-2xl font-bold mb-4">Phone Verification</h2>

      {message && (
        <div
          className={`p-3 mb-4 rounded ${
            message.includes('success') || message.includes('sent')
              ? 'bg-green-100 text-green-700'
              : 'bg-red-100 text-red-700'
          }`}
        >
          {message}
        </div>
      )}

      {step === 'phone' && (
        <div>
          <input
            type="tel"
            placeholder="+1234567890"
            value={phoneNumber}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setPhoneNumber(e.target.value)}
            className="w-full p-3 border rounded mb-4"
          />
          <button
            onClick={sendCode}
            disabled={loading || !phoneNumber}
            className="w-full bg-blue-500 text-white p-3 rounded disabled:opacity-50"
          >
            {loading ? 'Sending...' : 'Send Verification Code'}
          </button>
        </div>
      )}

      {step === 'code' && (
        <div>
          <input
            type="text"
            placeholder="Enter 6-digit code"
            value={code}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setCode(e.target.value)}
            className="w-full p-3 border rounded mb-4"
            maxLength={6}
          />
          <button
            onClick={verifyCode}
            disabled={loading || code.length < 4}
            className="w-full bg-green-500 text-white p-3 rounded mb-2 disabled:opacity-50"
          >
            {loading ? 'Verifying...' : 'Verify Code'}
          </button>
          <button
            onClick={resendCode}
            disabled={loading}
            className="w-full bg-gray-500 text-white p-3 rounded disabled:opacity-50"
          >
            {loading ? 'Resending...' : 'Resend Code'}
          </button>
        </div>
      )}

      {step === 'verified' && (
        <div className="text-center">
          <div className="text-green-500 text-6xl mb-4">✓</div>
          <p className="text-xl">Phone Verified!</p>
        </div>
      )}
    </div>
  );
}
