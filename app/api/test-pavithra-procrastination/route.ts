import { NextResponse } from 'next/server';
import { Pool } from 'pg';
import { initializeTwilioService } from '@/lib/twilio-service';

export async function POST() {
  let client;
  
  try {
    console.log('🎭 Testing Pavithra procrastination detection and calling...');
    
    const results: {
      steps: any[];
      finalResult: any;
    } = {
      steps: [],
      finalResult: {}
    };
    
    // Step 1: Find Pavithra in database
    console.log('👤 Step 1: Finding Pavithra in database...');
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_wD7HCEosz8Zx@ep-fancy-salad-adcbugax-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require',
      ssl: { rejectUnauthorized: false },
      max: 1,
      connectionTimeoutMillis: 10000,
    });

    client = await pool.connect();
    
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
    
    const pavithra = userResult.rows[0];
    results.steps.push({
      step: 1,
      name: 'Find User',
      success: true,
      user: {
        id: pavithra.id,
        name: pavithra.name,
        email: pavithra.email,
        phone_number: pavithra.phone_number,
        firm_name: pavithra.firm_name
      }
    });
    
    // Step 2: Check if phone number exists
    console.log('📱 Step 2: Checking phone number...');
    if (!pavithra.phone_number) {
      client.release();
      await pool.end();
      return NextResponse.json({
        success: false,
        error: 'Pavithra has no phone number',
        user: pavithra,
        suggestion: 'Add phone number through the UI or update database'
      });
    }
    
    results.steps.push({
      step: 2,
      name: 'Phone Number Check',
      success: true,
      phone_number: pavithra.phone_number
    });
    
    // Step 3: Simulate procrastination by updating last activity to 15 minutes ago
    console.log('⏰ Step 3: Simulating procrastination (15 minutes inactive)...');
    const fifteenMinutesAgo = Date.now() - (15 * 60 * 1000);
    
    await client.query(`
      UPDATE users 
      SET updated_at = $1
      WHERE id = $2
    `, [fifteenMinutesAgo.toString(), pavithra.id]);
    
    results.steps.push({
      step: 3,
      name: 'Simulate Procrastination',
      success: true,
      minutesInactive: 15,
      lastActivity: new Date(fifteenMinutesAgo).toISOString()
    });
    
    client.release();
    await pool.end();
    
    // Step 4: Initialize Twilio service
    console.log('📞 Step 4: Initializing Twilio service...');
    const config = {
      accountSid: process.env.TWILIO_ACCOUNT_SID || 'your_twilio_account_sid',
      authToken: process.env.TWILIO_AUTH_TOKEN || 'your_twilio_auth_token',
      fromNumber: process.env.TWILIO_FROM_NUMBER || '+1234567890'
    };
    
    const twilioService = initializeTwilioService(config);
    results.steps.push({
      step: 4,
      name: 'Twilio Initialization',
      success: true,
      config: {
        accountSid: config.accountSid,
        fromNumber: config.fromNumber
      }
    });
    
    // Step 5: Test procrastination detection logic
    console.log('🔍 Step 5: Testing procrastination detection...');
    const now = new Date();
    const lastUpdate = new Date(fifteenMinutesAgo);
    const minutesInactive = (now.getTime() - lastUpdate.getTime()) / (1000 * 60);
    const needsCall = minutesInactive >= 10; // 10 minute threshold
    
    results.steps.push({
      step: 5,
      name: 'Procrastination Detection',
      success: true,
      minutesInactive: Math.round(minutesInactive),
      threshold: 10,
      needsCall: needsCall
    });
    
    // Step 6: Make the call if needed
    if (needsCall) {
      console.log('🚨 Step 6: Making productivity call to Pavithra...');
      
      try {
        const callResult = await twilioService.makeProductivityCall(pavithra);
        results.steps.push({
          step: 6,
          name: 'Productivity Call',
          success: callResult.success,
          callResult: callResult
        });
        
        results.finalResult = {
          success: true,
          message: 'Pavithra procrastination test completed successfully',
          callMade: callResult.success,
          callSid: callResult.callSid,
          employee: pavithra.name,
          phoneNumber: pavithra.phone_number,
          minutesInactive: Math.round(minutesInactive)
        };
        
      } catch (error) {
        results.steps.push({
          step: 6,
          name: 'Productivity Call',
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
        
        results.finalResult = {
          success: false,
          message: 'Call failed',
          error: error instanceof Error ? error.message : 'Unknown error'
        };
      }
    } else {
      results.steps.push({
        step: 6,
        name: 'Productivity Call',
        success: true,
        message: 'No call needed - within activity threshold'
      });
      
      results.finalResult = {
        success: true,
        message: 'No call needed - Pavithra is within activity threshold',
        callMade: false,
        minutesInactive: Math.round(minutesInactive)
      };
    }
    
    console.log('✅ Pavithra procrastination test completed!');
    
    return NextResponse.json({
      success: true,
      message: 'Pavithra procrastination test completed',
      results: results,
      summary: {
        userFound: true,
        hasPhoneNumber: true,
        procrastinationDetected: needsCall,
        callAttempted: needsCall,
        callSuccessful: results.finalResult.callMade || false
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
    
    console.error('❌ Pavithra procrastination test failed:', error);
    return NextResponse.json(
      { error: 'Test failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}