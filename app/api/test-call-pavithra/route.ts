import { NextResponse } from 'next/server';
import { Pool } from 'pg';

export async function POST() {
  let client;
  
  try {
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_wD7HCEosz8Zx@ep-fancy-salad-adcbugax-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require',
      ssl: { rejectUnauthorized: false },
      max: 1,
      connectionTimeoutMillis: 10000,
    });

    client = await pool.connect();
    
    // Find Pavithra in the database
    const userResult = await client.query(`
      SELECT * FROM users 
      WHERE name ILIKE '%pavithra%' 
      ORDER BY created_at DESC 
      LIMIT 1
    `);
    
    if (userResult.rows.length === 0) {
      client.release();
      await pool.end();
      return NextResponse.json({
        success: false,
        error: 'Pavithra not found in database'
      });
    }
    
    const user = userResult.rows[0];
    console.log('📞 Found user:', user);
    
    if (!user.phone_number) {
      client.release();
      await pool.end();
      return NextResponse.json({
        success: false,
        error: 'Pavithra has no phone number in database',
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          phone_number: user.phone_number
        }
      });
    }
    
    // Make the Twilio call
    const twilioConfig = {
      accountSid: process.env.TWILIO_ACCOUNT_SID || 'your_twilio_account_sid',
      authToken: process.env.TWILIO_AUTH_TOKEN || 'your_twilio_auth_token',
      fromNumber: process.env.TWILIO_FROM_NUMBER || '+1234567890'
    };
    
    const callData = {
      To: user.phone_number,
      From: twilioConfig.fromNumber,
      Twiml: `<?xml version="1.0" encoding="UTF-8"?>
<Response>
    <Say voice="alice" language="en-US">
        Hello ${user.name}! This is a test call from your HR dashboard.
        The Twilio integration is working properly.
        You can now receive productivity reminders through this system.
        Thank you for testing!
    </Say>
</Response>`,
      Timeout: '30',
      Record: 'false'
    };

    const params = new URLSearchParams(callData);

    console.log(`📞 Making test call to ${user.name} at ${user.phone_number}`);
    
    const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${twilioConfig.accountSid}/Calls.json`, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${Buffer.from(`${twilioConfig.accountSid}:${twilioConfig.authToken}`).toString('base64')}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: params
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Twilio API error: ${response.status} ${errorText}`);
    }

    const callResult = await response.json();
    console.log(`✅ Call initiated successfully. SID: ${callResult.sid}`);
    
    client.release();
    await pool.end();

    return NextResponse.json({
      success: true,
      message: `Test call initiated to ${user.name}`,
      callSid: callResult.sid,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone_number: user.phone_number
      },
      callDetails: {
        to: user.phone_number,
        from: twilioConfig.fromNumber,
        status: callResult.status
      }
    });
    
  } catch (error) {
    if (client) {
      try {
        client.release();
      } catch (releaseError) {
        // Ignore release errors
      }
    }
    
    console.error('❌ Test call failed:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Test call failed', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}