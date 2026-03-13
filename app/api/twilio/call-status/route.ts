import { NextRequest, NextResponse } from 'next/server';
import { getTwilioService } from '@/lib/twilio-service';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    
    const callSid = formData.get('CallSid') as string;
    const callStatus = formData.get('CallStatus') as string;
    const callDuration = formData.get('CallDuration') as string;
    
    console.log(`📞 Twilio callback - Call ${callSid}: ${callStatus}, Duration: ${callDuration}s`);
    
    const twilioService = getTwilioService();
    if (twilioService) {
      await twilioService.handleCallStatus(
        callSid, 
        callStatus, 
        callDuration ? parseInt(callDuration) : undefined
      );
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('❌ Error handling Twilio callback:', error);
    return NextResponse.json(
      { error: 'Failed to handle call status' },
      { status: 500 }
    );
  }
}