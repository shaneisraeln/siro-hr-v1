import { NextResponse } from 'next/server';

export async function GET() {
  try {
    console.log('🔍 Testing Exotel account connection...');
    
    const exotelConfig = {
      accountSid: 'porygon2',
      apiKey: 'f05f5db983fde658250b8dbc051e9578b7fe9127a0f1e124',
      apiToken: '0ee7443aeed7caedeaa043a3bc57dc6d4bdcdaba94768dfa'
    };
    
    // Test account details endpoint
    const accountUrl = `https://api.exotel.com/v1/Accounts/${exotelConfig.accountSid}.json`;
    
    console.log('🔗 Testing URL:', accountUrl);
    
    const response = await fetch(accountUrl, {
      method: 'GET',
      headers: {
        'Authorization': `Basic ${Buffer.from(`${exotelConfig.apiKey}:${exotelConfig.apiToken}`).toString('base64')}`,
        'Content-Type': 'application/json'
      }
    });

    const responseText = await response.text();
    console.log('📞 Exotel account response:', response.status, responseText);

    if (!response.ok) {
      throw new Error(`Exotel API error: ${response.status} ${responseText}`);
    }

    let accountData;
    try {
      accountData = JSON.parse(responseText);
    } catch (parseError) {
      console.log('📞 Could not parse JSON, raw response:', responseText);
      accountData = { raw: responseText };
    }

    return NextResponse.json({
      success: true,
      message: 'Exotel account connection successful',
      accountData: accountData,
      config: {
        accountSid: exotelConfig.accountSid,
        region: 'Singapore',
        apiEndpoint: 'api.exotel.com'
      }
    });
    
  } catch (error) {
    console.error('❌ Exotel account test failed:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Exotel account test failed', 
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}