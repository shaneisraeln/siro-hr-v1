import { NextRequest, NextResponse } from 'next/server';
import { getExotelService } from '@/lib/exotel-service';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    console.log('📞 Received Exotel call status update:', body);
    
    const exotelService = getExotelService();
    if (!exotelService) {
      console.warn('⚠️ Exotel service not initialized');
      return NextResponse.json({ error: 'Exotel service not initialized' }, { status: 400 });
    }

    // Extract call information from Exotel callback
    const callSid = body.CallSid || body.call_sid;
    const callStatus = body.CallStatus || body.status;
    const callDuration = parseInt(body.CallDuration || body.duration || '0');

    if (callSid && callStatus) {
      await exotelService.handleCallStatus(callSid, callStatus, callDuration);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('❌ Error handling Exotel call status:', error);
    return NextResponse.json(
      { error: 'Failed to handle call status' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const companyName = searchParams.get('companyName');

    const exotelService = getExotelService();
    if (!exotelService) {
      return NextResponse.json({ error: 'Exotel service not initialized' }, { status: 400 });
    }

    const stats = await exotelService.getCallStatistics(companyName || undefined);
    
    return NextResponse.json({
      success: true,
      stats: {
        totalCalls: parseInt(stats?.total_calls || '0'),
        answeredCalls: parseInt(stats?.answered_calls || '0'),
        missedCalls: parseInt(stats?.missed_calls || '0'),
        callsToday: parseInt(stats?.calls_today || '0'),
        avgCallDuration: parseFloat(stats?.avg_call_duration || '0'),
        responseRate: stats?.total_calls > 0 
          ? Math.round((parseInt(stats.answered_calls) / parseInt(stats.total_calls)) * 100)
          : 0,
        provider: 'Exotel'
      }
    });
  } catch (error) {
    console.error('❌ Error getting call statistics:', error);
    return NextResponse.json(
      { error: 'Failed to get call statistics' },
      { status: 500 }
    );
  }
}