// File: app/api/send-otp/route.ts
// Next.js 13+ App Router API Route for sending OTP via Fazpass

import { NextRequest, NextResponse } from 'next/server';
//
const FAZPASS_CONFIG = {
  BASE_URL: "https://api.fazpass.com",
  REQUEST_ENDPOINT: "/v1/otp/request",
  MERCHANT_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZGVudGlmaWVyIjoxNDc2MH0.YB3We7GEJS_wu167vIH-BCplu2Mb2zTn9vmdfqAbwc8",
  GATEWAY_KEY: "39c9cf1b-f6c8-416a-af69-eaa39a961c16"
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { phone } = body;

    // Validate phone number
    if (!phone) {
      return NextResponse.json({ 
        success: false, 
        message: 'رقم الهاتف مطلوب' 
      }, { status: 400 });
    }

    // Validate phone format (should start with country code)
    if (!/^\d{10,15}$/.test(phone)) {
      return NextResponse.json({
        success: false,
        message: 'صيغة رقم الهاتف غير صحيحة'
      }, { status: 400 });
    }

    const headers = {
      "Authorization": `Bearer ${FAZPASS_CONFIG.MERCHANT_KEY}`,
      "Content-Type": "application/json"
    };

    const requestPayload = {
      phone: phone,
      gateway_key: FAZPASS_CONFIG.GATEWAY_KEY
    };

    console.log('Sending OTP request to Fazpass:', { phone });

    const response = await fetch(
      `${FAZPASS_CONFIG.BASE_URL}${FAZPASS_CONFIG.REQUEST_ENDPOINT}`,
      {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(requestPayload)
      }
    );

    const data = await response.json();
    console.log('Fazpass response:', data);

    if (response.status === 200 && data.status) {
      return NextResponse.json({
        success: true,
        otpId: data.data.id,
        message: 'تم إرسال رمز التحقق بنجاح'
      });
    } else {
      console.error('Fazpass OTP Request Error:', data);
      return NextResponse.json({
        success: false,
        message: data.message || 'فشل في إرسال رمز التحقق'
      }, { status: 422 });
    }
  } catch (error) {
    console.error('OTP Send Error:', error);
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