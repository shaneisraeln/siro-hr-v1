import { NextRequest, NextResponse } from 'next/server';
import { initializeExotelService, getExotelService } from '@/lib/exotel-service';

export async function POST(request: NextRequest) {
  try {
    const config = await request.json();
    
    console.log('🔄 Starting Exotel monitoring with config:', {
      accountSid: config.accountSid,
      subdomain: config.subdomain,
      fromNumber: config.fromNumber,
      intervalMinutes: config.intervalMinutes
    });

    const exotelService = initializeExotelService({
      accountSid: config.accountSid,
      apiKey: config.apiKey,
      apiToken: config.apiToken,
      subdomain: config.subdomain,
      fromNumber: config.fromNumber
    });

    exotelService.startMonitoring(config.intervalMinutes || 2);

    return NextResponse.json({
      success: true,
      message: 'Exotel monitoring started successfully',
      intervalMinutes: config.intervalMinutes || 2
    });
  } catch (error) {
    console.error('❌ Failed to start Exotel monitoring:', error);
    return NextResponse.json(
      { error: 'Failed to start monitoring' },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    const exotelService = getExotelService();
    if (exotelService) {
      exotelService.stopMonitoring();
    }

    return NextResponse.json({
      success: true,
      message: 'Exotel monitoring stopped'
    });
  } catch (error) {
    console.error('❌ Failed to stop Exotel monitoring:', error);
    return NextResponse.json(
      { error: 'Failed to stop monitoring' },
      { status: 500 }
    );
  }
}