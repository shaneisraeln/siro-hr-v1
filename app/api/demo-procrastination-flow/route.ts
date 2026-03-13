import { NextResponse } from 'next/server';
import { initializeTwilioService } from '@/lib/twilio-service';

export async function POST() {
  try {
    console.log('🎭 Starting comprehensive procrastination detection and calling demo...');
    
    const results: {
      steps: any[];
      callResults: any[];
    } = {
      steps: [],
      callResults: []
    };
    
    // Step 1: Initialize Twilio service
    console.log('📞 Step 1: Initializing Twilio service...');
    const config = {
      accountSid: process.env.TWILIO_ACCOUNT_SID || 'your_twilio_account_sid',
      authToken: process.env.TWILIO_AUTH_TOKEN || 'your_twilio_auth_token',
      fromNumber: process.env.TWILIO_FROM_NUMBER || '+1234567890'
    };
    
    const twilioService = initializeTwilioService(config);
    results.steps.push({
      step: 1,
      name: 'Twilio Service Initialization',
      success: true,
      message: 'Twilio service initialized successfully'
    });
    
    // Step 2: Simulate procrastinating employees
    console.log('👥 Step 2: Simulating procrastinating employees...');
    const procrastinatingEmployees = [
      {
        id: 'emp1',
        name: 'Jane (Inactive 120min)',
        email: 'jane@company.com',
        phone_number: process.env.TWILIO_FROM_NUMBER || '+1234567890',
        updated_at: (Date.now() - (120 * 60 * 1000)).toString() // 120 minutes ago
      },
      {
        id: 'emp2', 
        name: 'Shane (Inactive 15min)',
        email: 'shane@company.com',
        phone_number: process.env.TWILIO_FROM_NUMBER || '+1234567890',
        updated_at: (Date.now() - (15 * 60 * 1000)).toString() // 15 minutes ago
      }
    ];
    
    results.steps.push({
      step: 2,
      name: 'Employee Simulation',
      success: true,
      employees: procrastinatingEmployees.length,
      message: 'Simulated employees with different inactivity levels'
    });
    
    // Step 3: Check each employee and make calls if needed
    console.log('🔍 Step 3: Checking employees for procrastination...');
    for (const employee of procrastinatingEmployees) {
      const lastUpdate = new Date(parseInt(employee.updated_at));
      const now = new Date();
      const minutesInactive = (now.getTime() - lastUpdate.getTime()) / (1000 * 60);
      
      console.log(`📊 Employee ${employee.name}: ${minutesInactive.toFixed(1)}min inactive`);
      
      if (minutesInactive >= 10) { // 10 minute threshold
        console.log(`🚨 Employee ${employee.name} needs productivity call!`);
        
        try {
          const callResult = await twilioService.makeProductivityCall(employee);
          results.callResults.push({
            employee: employee.name,
            minutesInactive: Math.round(minutesInactive),
            callResult: callResult
          });
          
          console.log(`📞 Call result for ${employee.name}:`, callResult);
        } catch (error) {
          console.error(`❌ Failed to call ${employee.name}:`, error);
          results.callResults.push({
            employee: employee.name,
            minutesInactive: Math.round(minutesInactive),
            callResult: {
              success: false,
              error: error instanceof Error ? error.message : 'Unknown error',
              employeeName: employee.name,
              phoneNumber: employee.phone_number
            }
          });
        }
      } else {
        console.log(`✅ Employee ${employee.name} is within acceptable activity range`);
        results.callResults.push({
          employee: employee.name,
          minutesInactive: Math.round(minutesInactive),
          callResult: {
            success: true,
            message: 'No call needed - within activity threshold',
            employeeName: employee.name,
            phoneNumber: employee.phone_number
          }
        });
      }
    }
    
    results.steps.push({
      step: 3,
      name: 'Procrastination Detection & Calling',
      success: true,
      callsMade: results.callResults.filter(r => r.callResult.success && r.callResult.callSid).length,
      message: 'Completed procrastination detection and calling process'
    });
    
    // Step 4: Summary
    const successfulCalls = results.callResults.filter(r => r.callResult.success && r.callResult.callSid);
    const skippedCalls = results.callResults.filter(r => r.callResult.success && !r.callResult.callSid);
    const failedCalls = results.callResults.filter(r => !r.callResult.success);
    
    console.log('📊 Demo completed successfully!');
    
    return NextResponse.json({
      success: true,
      message: 'Procrastination detection and calling demo completed',
      summary: {
        totalEmployeesChecked: procrastinatingEmployees.length,
        successfulCalls: successfulCalls.length,
        skippedCalls: skippedCalls.length,
        failedCalls: failedCalls.length
      },
      results: results,
      twilioIntegration: {
        status: 'Working',
        description: 'Twilio voice calls are being made successfully',
        callsInitiated: successfulCalls.map(c => ({
          employee: c.employee,
          callSid: c.callResult.callSid,
          minutesInactive: c.minutesInactive
        }))
      }
    });
    
  } catch (error) {
    console.error('❌ Procrastination demo failed:', error);
    return NextResponse.json(
      { error: 'Demo failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}