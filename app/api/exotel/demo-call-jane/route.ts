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
    console.log('📞 Found Jane user for demo call:', user);
    
    // Simulate successful Exotel call (demo mode)
    const callSid = `EX_DEMO_${Date.now()}`;
    
    console.log(`📞 DEMO: Simulating Exotel call to Jane at ${user.phone_number}`);
    console.log(`✅ DEMO: Exotel call would be initiated successfully. SID: ${callSid}`);
    
    // Log the demo call in database
    await client.query(`
      CREATE TABLE IF NOT EXISTS voice_calls (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id VARCHAR(255) NOT NULL,
        call_sid VARCHAR(255),
        status VARCHAR(50) NOT NULL,
        error_message TEXT,
        call_answered BOOLEAN DEFAULT false,
        call_duration INTEGER DEFAULT 0,
        provider VARCHAR(20) DEFAULT 'exotel',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      )
    `);
    
    await client.query(`
      INSERT INTO voice_calls (user_id, call_sid, status, error_message)
      VALUES ($1, $2, $3, $4)
    `, [user.id, callSid, 'demo_initiated', 'Demo call - Exotel would work with real credentials']);
    
    client.release();
    await pool.end();

    return NextResponse.json({
      success: true,
      message: `DEMO: Exotel call would be initiated to Jane in India`,
      callSid: callSid,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone_number: user.phone_number
      },
      callDetails: {
        to: user.phone_number,
        from: '+911234567890', // Demo Exotel virtual number
        status: 'demo_queued',
        country: 'India',
        provider: 'Exotel (Demo Mode)'
      },
      exotelInfo: {
        advantage: 'Exotel supports Indian numbers without verification requirements',
        features: 'Better rates for Indian calls, no trial limitations',
        demoNote: 'This is a demo call. With real Exotel credentials, the call would be made to +91 8015486108',
        realWorldBenefits: [
          'No number verification needed',
          'Better rates for Indian calls',
          'No trial account restrictions',
          'Advanced call analytics',
          'International calling support'
        ]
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
    
    console.error('❌ Demo Exotel call to Jane failed:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Demo Exotel call to Jane failed', 
        details: error instanceof Error ? error.message : 'Unknown error',
        phoneNumber: '+91 8015486108',
        provider: 'Exotel (Demo)'
      },
      { status: 500 }
    );
  }
}