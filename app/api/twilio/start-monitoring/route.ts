import { NextRequest, NextResponse } from 'next/server';
import { initializeTwilioService } from '@/lib/twilio-service';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { accountSid, authToken, fromNumber, intervalMinutes = 2 } = body;
    
    if (!accountSid || !authToken || !fromNumber) {
      return NextResponse.json(
        { error: 'Missing required Twilio configuration' },
        { status: 400 }
      );
    }
    
    console.log('🚀 Starting Twilio voice agent monitoring...');
    
    const twilioService = initializeTwilioService({
      accountSid,
      authToken,
      fromNumber
    });
    
    twilioService.startMonitoring(intervalMinutes);
    
    return NextResponse.json({ 
      success: true, 
      message: `Voice agent monitoring started (checking every ${intervalMinutes} minutes)`,
      intervalMinutes
    });
  } catch (error) {
    console.error('❌ Error starting Twilio monitoring:', error);
    return NextResponse.json(
      { error: 'Failed to start monitoring' },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    const { getTwilioService } = await import('@/lib/twilio-service');
    const twilioService = getTwilioService();
    
    if (twilioService) {
      twilioService.stopMonitoring();
      return NextResponse.json({ 
        success: true, 
        message: 'Voice agent monitoring stopped' 
      });
    }
    
    return NextResponse.json({ 
      success: true, 
      message: 'No monitoring was active' 
    });
  } catch (error) {
    console.error('❌ Error stopping Twilio monitoring:', error);
    return NextResponse.json(
      { error: 'Failed to stop monitoring' },
      { status: 500 }
    );
  }
}