// File: app/api/verify-otp/route.ts
// Next.js 13+ App Router API Route for verifying OTP via Fazpass

import { NextRequest, NextResponse } from 'next/server';

const FAZPASS_CONFIG = {
  BASE_URL: "https://api.fazpass.com",
  VERIFY_ENDPOINT: "/v1/otp/verify",
  MERCHANT_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZGVudGlmaWVyIjoxNDc2MH0.YB3We7GEJS_wu167vIH-BCplu2Mb2zTn9vmdfqAbwc8"
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { otpId, otp } = body;

    // Validate required fields
    if (!otpId || !otp) {
      return NextResponse.json({ 
        success: false, 
        message: 'معرف OTP ورمز التحقق مطلوبان' 
      }, { status: 400 });
    }

    // Validate OTP format (should be 6 digits)
    if (!/^\d{4}$/.test(otp)) {
      return NextResponse.json({
        success: false,
        message: 'رمز التحقق يجب أن يكون 4 أرقام'
      }, { status: 400 });
    }

    const headers = {
      "Authorization": `Bearer ${FAZPASS_CONFIG.MERCHANT_KEY}`,
      "Content-Type": "application/json"
    };

    const verifyPayload = {
      otp_id: otpId,
      otp: otp
    };

    console.log('Verifying OTP with Fazpass:', { otpId, otp: '******' });

    const response = await fetch(
      `${FAZPASS_CONFIG.BASE_URL}${FAZPASS_CONFIG.VERIFY_ENDPOINT}`,
      {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(verifyPayload)
      }
    );

    const data = await response.json();
    console.log('Fazpass verify response:', data);

    if (response.status === 200 && data.status) {
      return NextResponse.json({
        success: true,
        message: 'تم التحقق من الرمز بنجاح',
        data: data.data // Include any additional data from Fazpass
      });
    } else {
      console.error('Fazpass OTP Verify Error:', data);
      
      // Handle specific error cases
      let errorMessage = 'رمز التحقق غير صحيح';
      
      if (data.message) {
        if (data.message.includes('expired')) {
          errorMessage = 'انتهت صلاحية رمز التحقق - اطلب رمز جديد';
        } else if (data.message.includes('invalid')) {
          errorMessage = 'رمز التحقق غير صحيح';
        } else if (data.message.includes('used')) {
          errorMessage = 'تم استخدام هذا الرمز بالفعل';
        } else {
          errorMessage = data.message;
        }
      }

      return NextResponse.json({
        success: false,
        message: errorMessage
      }, { status: 400 });
    }
  } catch (error) {
    console.error('OTP Verify Error:', error);
    return NextResponse.json({
      success: false,
      message: 'خطأ في الخادم - حاول مرة أخرى'
    }, { status: 500 });
  }
}

// Handle other HTTP methods
export async function GET() {
  return NextResponse.json({ 
    success: false,
    message: 'Method not allowed' 
  }, { status: 405 });
}

export async function PUT() {
  return NextResponse.json({ 
    success: false,
    message: 'Method not allowed' 
  }, { status: 405 });
}

export async function DELETE() {
  return NextResponse.json({ 
    success: false,
    message: 'Method not allowed' 
  }, { status: 405 });
}