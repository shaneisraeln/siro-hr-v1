import { NextResponse } from 'next/server';

export async function GET() {
  try {
    console.log('🔍 Getting Exotel virtual numbers...');
    
    const exotelConfig = {
      accountSid: 'porygon2',
      apiKey: 'f05f5db983fde658250b8dbc051e9578b7fe9127a0f1e124',
      apiToken: '0ee7443aeed7caedeaa043a3bc57dc6d4bdcdaba94768dfa'
    };
    
    // Get virtual numbers endpoint
    const numbersUrl = `https://api.exotel.com/v1/Accounts/${exotelConfig.accountSid}/IncomingPhoneNumbers.json`;
    
    console.log('🔗 Getting numbers from:', numbersUrl);
    
    const response = await fetch(numbersUrl, {
      method: 'GET',
      headers: {
        'Authorization': `Basic ${Buffer.from(`${exotelConfig.apiKey}:${exotelConfig.apiToken}`).toString('base64')}`,
        'Content-Type': 'application/json'
      }
    });

    const responseText = await response.text();
    console.log('📞 Exotel numbers response:', response.status, responseText);

    if (!response.ok) {
      throw new Error(`Exotel API error: ${response.status} ${responseText}`);
    }

    let numbersData;
    try {
      numbersData = JSON.parse(responseText);
    } catch (parseError) {
      console.log('📞 Could not parse JSON, raw response:', responseText);
      numbersData = { raw: responseText };
    }

    return NextResponse.json({
      success: true,
      message: 'Exotel virtual numbers retrieved',
      numbersData: numbersData,
      config: {
        accountSid: exotelConfig.accountSid,
        region: 'Singapore',
        apiEndpoint: 'api.exotel.com'
      }
    });
    
  } catch (error) {
    console.error('❌ Exotel numbers retrieval failed:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Exotel numbers retrieval failed', 
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}