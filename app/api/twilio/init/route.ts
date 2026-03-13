import { NextResponse } from 'next/server';
import { initializeTwilioService } from '@/lib/twilio-service';

export async function POST() {
  try {
    console.log('🚀 Initializing Twilio with provided credentials...');
    
    const config = {
      accountSid: process.env.TWILIO_ACCOUNT_SID || 'your_twilio_account_sid',
      authToken: process.env.TWILIO_AUTH_TOKEN || 'your_twilio_auth_token',
      fromNumber: process.env.TWILIO_FROM_NUMBER || '+1234567890'
    };
    
    const twilioService = initializeTwilioService(config);
    twilioService.startMonitoring(2); // Check every 2 minutes
    
    console.log('✅ Twilio service initialized and monitoring started');
    
    return NextResponse.json({
      success: true,
      message: 'Twilio service initialized successfully',
      config: {
        accountSid: config.accountSid,
        fromNumber: config.fromNumber,
        monitoring: true
      }
    });
  } catch (error) {
    console.error('❌ Failed to initialize Twilio:', error);
    return NextResponse.json(
      { error: 'Failed to initialize Twilio service' },
      { status: 500 }
    );
  }
}