import { NextRequest, NextResponse } from 'next/server';
import { getTwilioService, initializeTwilioService } from '@/lib/twilio-service';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const companyName = searchParams.get('companyName');
    
    if (!companyName) {
      return NextResponse.json(
        { error: 'companyName parameter is required' },
        { status: 400 }
      );
    }
    
    let twilioService = getTwilioService();
    
    // Auto-initialize if not already initialized
    if (!twilioService) {
      console.log('🔄 Auto-initializing Twilio service...');
      const config = {
        accountSid: process.env.TWILIO_ACCOUNT_SID || 'your_twilio_account_sid',
        authToken: process.env.TWILIO_AUTH_TOKEN || 'your_twilio_auth_token',
        fromNumber: process.env.TWILIO_FROM_NUMBER || '+1234567890'
      };
      
      twilioService = initializeTwilioService(config);
      twilioService.startMonitoring(2);
      console.log('✅ Twilio auto-initialized');
    }
    
    const stats = await twilioService.getCallStatistics(companyName);
    
    return NextResponse.json({
      success: true,
      stats: {
        totalCalls: parseInt(stats?.total_calls || '0'),
        answeredCalls: parseInt(stats?.answered_calls || '0'),
        missedCalls: parseInt(stats?.missed_calls || '0'),
        callsToday: parseInt(stats?.calls_today || '0'),
        avgCallDuration: Math.round(stats?.avg_call_duration || 0),
        responseRate: stats?.total_calls > 0 ? 
          Math.round((stats.answered_calls / stats.total_calls) * 100) : 0
      }
    });
  } catch (error) {
    console.error('❌ Error getting call statistics:', error);
    return NextResponse.json(
      { error: 'Failed to get call statistics', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}