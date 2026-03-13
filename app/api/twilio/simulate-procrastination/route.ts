import { NextRequest, NextResponse } from 'next/server';
import { getTwilioService } from '@/lib/twilio-service';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, wastedMinutes = 20 } = body;
    
    if (!userId) {
      return NextResponse.json(
        { error: 'userId is required' },
        { status: 400 }
      );
    }
    
    const twilioService = getTwilioService();
    if (!twilioService) {
      return NextResponse.json(
        { error: 'Twilio service not initialized' },
        { status: 400 }
      );
    }
    
    console.log(`🎭 Simulating procrastination for user ${userId} (${wastedMinutes} minutes)`);
    
    await twilioService.simulateProcrastination(userId, wastedMinutes);
    
    return NextResponse.json({ 
      success: true, 
      message: `Simulated ${wastedMinutes} minutes of procrastination for user ${userId}`,
      userId,
      wastedMinutes
    });
  } catch (error) {
    console.error('❌ Error simulating procrastination:', error);
    return NextResponse.json(
      { error: 'Failed to simulate procrastination' },
      { status: 500 }
    );
  }
}