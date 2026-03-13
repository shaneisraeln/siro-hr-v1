import { NextResponse } from 'next/server';
import { initializeExotelService } from '@/lib/exotel-service';

export async function POST() {
  try {
    console.log('🚀 Initializing Exotel with provided credentials...');
    
    const config = {
      accountSid: 'porygon2',
      apiKey: 'f05f5db983fde658250b8dbc051e9578b7fe9127a0f1e124',
      apiToken: '0ee7443aeed7caedeaa043a3bc57dc6d4bdcdaba94768dfa',
      subdomain: 'api.exotel.com',
      region: 'Singapore',
      fromNumber: '04448136212' // Your actual Exotel virtual number
    };
    
    const exotelService = initializeExotelService(config);
    exotelService.startMonitoring(2); // Check every 2 minutes
    
    console.log('✅ Exotel service initialized and monitoring started');
    
    return NextResponse.json({
      success: true,
      message: 'Exotel service initialized successfully',
      config: {
        accountSid: config.accountSid,
        fromNumber: config.fromNumber,
        subdomain: config.subdomain,
        monitoring: true,
        provider: 'Exotel'
      }
    });
  } catch (error) {
    console.error('❌ Failed to initialize Exotel:', error);
    return NextResponse.json(
      { error: 'Failed to initialize Exotel service' },
      { status: 500 }
    );
  }
}