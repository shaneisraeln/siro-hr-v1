import { NextResponse } from 'next/server';
import { getTwilioService, initializeTwilioService } from '@/lib/twilio-service';

export async function POST() {
  try {
    // Initialize Twilio service in the same request
    const config = {
      accountSid: process.env.TWILIO_ACCOUNT_SID || 'your_twilio_account_sid',
      authToken: process.env.TWILIO_AUTH_TOKEN || 'your_twilio_auth_token',
      fromNumber: process.env.TWILIO_FROM_NUMBER || '+1234567890'
    };
    
    const twilioService = initializeTwilioService(config);
    
    // Test employee data
    const testEmployee = {
      id: 'test-employee',
      name: 'Test Employee',
      email: 'test@example.com',
      phone_number: process.env.TWILIO_FROM_NUMBER || '+1234567890' // Use the Twilio number for testing
    };
    
    console.log('🧪 Testing Twilio call functionality...');
    const result = await twilioService.makeProductivityCall(testEmployee);
    
    return NextResponse.json({
      success: true,
      message: 'Test call initiated',
      result: result
    });
    
  } catch (error) {
    console.error('❌ Test Twilio call failed:', error);
    return NextResponse.json(
      { error: 'Test call failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}