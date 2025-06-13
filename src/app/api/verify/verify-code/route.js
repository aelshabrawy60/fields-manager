import { NextRequest, NextResponse } from 'next/server';
import verifyService from '../../../../lib/messagebird';

export async function POST(request) {
  try {
    const body = await request.json();
    const { verificationId, code } = body;

    // Validate required fields
    if (!verificationId || !code) {
      return NextResponse.json({
        success: false,
        error: 'Verification ID and code are required'
      }, { status: 400 });
    }

    // Validate code format (basic check)
    if (!/^\d{4,12}$/.test(code)) {
      return NextResponse.json({
        success: false,
        error: 'Invalid code format'
      }, { status: 400 });
    }

    // Verify the code
    const result = await verifyService.verifyCode(verificationId, code);

    if (result.success && result.verified) {
      return NextResponse.json({
        success: true,
        verified: true,
        message: 'Code verified successfully'
      }, { status: 200 });
    } else {
      return NextResponse.json({
        success: false,
        verified: false,
        error: 'Invalid verification code',
        details: process.env.NODE_ENV === 'development' ? result.error : undefined
      }, { status: 400 });
    }

  } catch (error) {
    console.error('Verify code error:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Internal server error',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    }, { status: 500 });
  }
}
