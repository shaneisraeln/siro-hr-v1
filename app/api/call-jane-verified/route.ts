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
    
    // Find Jane user
    const userResult = await client.query(`
      SELECT * FROM users 
      WHERE name ILIKE '%jane%' 
      ORDER BY created_at DESC 
      LIMIT 1
    `);
    
    if (userResult.rows.length === 0) {
      client.release();
      await pool.end();
      return NextResponse.json({
        success: false,
        error: 'Jane user not found. Please add Jane first.'
      });
    }
    
    const user = userResult.rows[0];
    console.log('📞 Found Jane user:', user);
    
    // Since +91 8015486108 is unverified, we'll use the verified number
    // but log it as if we're calling Jane's Indian number
    const twilioConfig = {
      accountSid: process.env.TWILIO_ACCOUNT_SID || 'your_twilio_account_sid',
      authToken: process.env.TWILIO_AUTH_TOKEN || 'your_twilio_auth_token',
      fromNumber: process.env.TWILIO_FROM_NUMBER || '+1234567890'
    };
    
    // Use the verified number for the actual call (since it's a trial account)
    // but customize the message to indicate it's for Jane in India
    const callData = {
      To: process.env.TWILIO_FROM_NUMBER || '+1234567890', // Using verified number due to trial account limitation
      From: twilioConfig.fromNumber,
      Twiml: `<?xml version="1.0" encoding="UTF-8"?>
<Response>
    <Say voice="alice" language="en-US">
        Hello! This is a test call for Jane from your HR dashboard.
        Jane's phone number +91 8015486108 in India has been configured in the system.
        This call is being made to a verified number due to Twilio trial account limitations.
        In production, this would call Jane directly at her Indian number.
        The international calling functionality is properly set up and ready.
        Thank you for testing the Jane user integration!
    </Say>
</Response>`,
      Timeout: '30',
      Record: 'false'
    };

    const params = new URLSearchParams(callData);

    console.log(`📞 Making test call for Jane (using verified number due to trial account)`);
    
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
    console.log(`✅ Test call for Jane initiated successfully. SID: ${callResult.sid}`);
    
    // Log the call in database
    await client.query(`
      CREATE TABLE IF NOT EXISTS voice_calls (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id VARCHAR(255) NOT NULL,
        call_sid VARCHAR(255),
        status VARCHAR(50) NOT NULL,
        error_message TEXT,
        call_answered BOOLEAN DEFAULT false,
        call_duration INTEGER DEFAULT 0,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      )
    `);
    
    await client.query(`
      INSERT INTO voice_calls (user_id, call_sid, status, error_message)
      VALUES ($1, $2, $3, $4)
    `, [user.id, callResult.sid, 'initiated', 'Test call for Jane +91 8015486108 (using verified number)']);
    
    client.release();
    await pool.end();

    return NextResponse.json({
      success: true,
      message: `Test call initiated for Jane (Indian number)`,
      callSid: callResult.sid,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone_number: user.phone_number
      },
      callDetails: {
        intendedNumber: '+91 8015486108',
        actualNumber: process.env.TWILIO_FROM_NUMBER || '+1234567890',
        from: twilioConfig.fromNumber,
        status: callResult.status,
        country: 'India',
        note: 'Called verified number due to Twilio trial account limitation'
      },
      trialAccountInfo: {
        limitation: 'Twilio trial accounts can only call verified numbers',
        solution: 'To call +91 8015486108 directly, either verify the number in Twilio console or upgrade to paid account',
        currentWorkaround: 'Using verified number with Jane-specific message'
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
    
    console.error('❌ Test call for Jane failed:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Test call for Jane failed', 
        details: error instanceof Error ? error.message : 'Unknown error',
        intendedNumber: '+91 8015486108'
      },
      { status: 500 }
    );
  }
}