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
    
    // First, find or create Shane user
    let userResult = await client.query(`
      SELECT * FROM users 
      WHERE name ILIKE '%shane%' 
      ORDER BY created_at DESC 
      LIMIT 1
    `);
    
    let user;
    if (userResult.rows.length === 0) {
      // Create Shane user if he doesn't exist
      const insertResult = await client.query(`
        INSERT INTO users (name, email, firm_name, phone_number, department, position, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, NOW(), $7)
        RETURNING *
      `, [
        'Shane',
        'shane@company.com',
        'Your Company Name',
        '+16308730087',
        'Development',
        'Senior Developer',
        Date.now().toString()
      ]);
      user = insertResult.rows[0];
      console.log('✅ Created new user Shane with phone number +16308730087');
    } else {
      user = userResult.rows[0];
      // Update Shane's phone number
      const updateResult = await client.query(`
        UPDATE users 
        SET phone_number = $1, updated_at = $2
        WHERE id = $3
        RETURNING *
      `, ['+16308730087', Date.now().toString(), user.id]);
      user = updateResult.rows[0];
      console.log('✅ Updated Shane\'s phone number to +16308730087');
    }
    
    console.log('📞 Found/Created user Shane:', user);
    
    // Make the Twilio call to Shane's US number
    const twilioConfig = {
      accountSid: process.env.TWILIO_ACCOUNT_SID || 'your_twilio_account_sid',
      authToken: process.env.TWILIO_AUTH_TOKEN || 'your_twilio_auth_token',
      fromNumber: process.env.TWILIO_FROM_NUMBER || '+1234567890'
    };
    
    const callData = {
      To: '+16308730087', // Shane's US number
      From: twilioConfig.fromNumber,
      Twiml: `<?xml version="1.0" encoding="UTF-8"?>
<Response>
    <Say voice="alice" language="en-US">
        Hello Shane! This is a productivity call from your HR dashboard.
        We are testing the calling functionality to your US phone number +1 630 873 0087.
        Your user account has been successfully configured in the system.
        The Twilio integration is working properly for US phone numbers.
        This demonstrates that the HR monitoring system can reach you for productivity reminders.
        Thank you for testing, Shane!
    </Say>
</Response>`,
      Timeout: '30',
      Record: 'false'
    };

    const params = new URLSearchParams(callData);

    console.log(`📞 Making call to Shane at +16308730087`);
    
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
    console.log(`✅ Call to Shane initiated successfully. SID: ${callResult.sid}`);
    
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
      INSERT INTO voice_calls (user_id, call_sid, status)
      VALUES ($1, $2, $3)
    `, [user.id, callResult.sid, 'initiated']);
    
    client.release();
    await pool.end();

    return NextResponse.json({
      success: true,
      message: `Call initiated to Shane in the US`,
      callSid: callResult.sid,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone_number: user.phone_number,
        firm_name: user.firm_name,
        department: user.department,
        position: user.position
      },
      callDetails: {
        to: '+16308730087',
        from: twilioConfig.fromNumber,
        status: callResult.status,
        country: 'United States',
        region: 'Illinois (630 area code)'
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
    
    console.error('❌ Call to Shane failed:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Call to Shane failed', 
        details: error instanceof Error ? error.message : 'Unknown error',
        phoneNumber: '+16308730087',
        country: 'United States'
      },
      { status: 500 }
    );
  }
}