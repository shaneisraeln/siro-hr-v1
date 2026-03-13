import { NextResponse } from 'next/server';
import { Pool } from 'pg';
import { initializeTwilioService } from '@/lib/twilio-service';

export async function POST() {
  let client;
  
  try {
    console.log('🔍 Looking for Pavi in the database...');
    
    // Connect to database
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_wD7HCEosz8Zx@ep-fancy-salad-adcbugax-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require',
      ssl: { rejectUnauthorized: false },
      max: 1,
      connectionTimeoutMillis: 10000,
    });

    client = await pool.connect();
    
    // Look for Pavi
    const result = await client.query(`
      SELECT * FROM users 
      WHERE name ILIKE '%pavi%' 
      ORDER BY created_at DESC 
      LIMIT 1
    `);
    
    if (result.rows.length === 0) {
      client.release();
      await pool.end();
      return NextResponse.json({
        success: false,
        message: 'Pavi not found in database',
        suggestion: 'Make sure Pavi is added through the UI first'
      });
    }
    
    const pavi = result.rows[0];
    console.log('👤 Found Pavi:', pavi);
    
    client.release();
    await pool.end();
    
    // Check if Pavi has a phone number
    if (!pavi.phone_number) {
      return NextResponse.json({
        success: false,
        message: 'Pavi found but no phone number',
        user: {
          id: pavi.id,
          name: pavi.name,
          email: pavi.email,
          phone_number: pavi.phone_number
        },
        suggestion: 'Add phone number through the UI or run: UPDATE users SET phone_number = \'+1234567890\' WHERE id = \'' + pavi.id + '\';'
      });
    }
    
    // Initialize Twilio and make test call
    console.log('📞 Testing call to Pavi...');
    const config = {
      accountSid: process.env.TWILIO_ACCOUNT_SID || 'your_twilio_account_sid',
      authToken: process.env.TWILIO_AUTH_TOKEN || 'your_twilio_auth_token',
      fromNumber: process.env.TWILIO_FROM_NUMBER || '+1234567890'
    };
    
    const twilioService = initializeTwilioService(config);
    const callResult = await twilioService.makeProductivityCall(pavi);
    
    return NextResponse.json({
      success: true,
      message: 'Test call to Pavi completed',
      user: {
        id: pavi.id,
        name: pavi.name,
        email: pavi.email,
        phone_number: pavi.phone_number
      },
      callResult: callResult
    });
    
  } catch (error) {
    if (client) {
      try {
        client.release();
      } catch (releaseError) {
        // Ignore release errors
      }
    }
    
    console.error('❌ Test Pavi call failed:', error);
    return NextResponse.json(
      { error: 'Test failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

export async function GET() {
  let client;
  
  try {
    // Just check if Pavi exists and show info
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_wD7HCEosz8Zx@ep-fancy-salad-adcbugax-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require',
      ssl: { rejectUnauthorized: false },
      max: 1,
      connectionTimeoutMillis: 10000,
    });

    client = await pool.connect();
    
    const result = await client.query(`
      SELECT * FROM users 
      WHERE name ILIKE '%pavi%' 
      ORDER BY created_at DESC 
      LIMIT 1
    `);
    
    client.release();
    await pool.end();
    
    if (result.rows.length === 0) {
      return NextResponse.json({
        found: false,
        message: 'Pavi not found in database'
      });
    }
    
    const pavi = result.rows[0];
    return NextResponse.json({
      found: true,
      user: {
        id: pavi.id,
        name: pavi.name,
        email: pavi.email,
        phone_number: pavi.phone_number,
        firm_name: pavi.firm_name,
        created_at: pavi.created_at
      },
      hasPhoneNumber: !!pavi.phone_number,
      readyForCalls: !!(pavi.phone_number && pavi.phone_number.trim() !== '')
    });
    
  } catch (error) {
    if (client) {
      try {
        client.release();
      } catch (releaseError) {
        // Ignore release errors
      }
    }
    
    return NextResponse.json(
      { error: 'Database error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}