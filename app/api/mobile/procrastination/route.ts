import { NextRequest, NextResponse } from 'next/server';
import { getTwilioService, initializeTwilioService } from '@/lib/twilio-service';

// POST /api/mobile/procrastination - Report procrastination from mobile app
export async function POST(request: NextRequest) {
  try {
    const { userId, wastedMinutes, distractingApps, reason } = await request.json();
    
    // Get or initialize Twilio service
    let twilioService = getTwilioService();
    if (!twilioService) {
      const config = {
        accountSid: process.env.TWILIO_ACCOUNT_SID || 'your_twilio_account_sid',
        authToken: process.env.TWILIO_AUTH_TOKEN || 'your_twilio_auth_token',
        fromNumber: process.env.TWILIO_FROM_NUMBER || '+1234567890'
      };
      twilioService = initializeTwilioService(config);
      twilioService.startMonitoring(2);
    }
    
    // Simulate procrastination for immediate call
    await twilioService.simulateProcrastination(userId, wastedMinutes || 20);
    
    console.log(`📱 Mobile procrastination report: ${userId} - ${wastedMinutes}min wasted - Apps: ${distractingApps?.join(', ')}`);
    
    return NextResponse.json({
      success: true,
      message: 'Procrastination reported successfully',
      action: 'Voice call will be initiated within 2 minutes',
      wastedMinutes: wastedMinutes || 20,
      timestamp: Date.now()
    });
    
  } catch (error) {
    console.error('❌ Mobile procrastination report failed:', error);
    return NextResponse.json(
      { error: 'Failed to report procrastination', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}