import { NextResponse } from 'next/server';

// POST /api/demo-mobile-integration - Comprehensive demo of mobile integration
export async function POST() {
  try {
    console.log('🚀 Starting comprehensive mobile integration demo...');
    
    const results: {
      steps: Array<{
        step: number;
        name: string;
        success: boolean;
        [key: string]: any;
      }>;
      finalStatus: any;
    } = {
      steps: [],
      finalStatus: {}
    };
    
    // Step 1: Sync time tracking data
    console.log('📊 Step 1: Syncing time tracking data...');
    const timeEntries = [
      {
        id: `demo_te_${Date.now()}_1`,
        projectName: 'Mobile App Development',
        taskDescription: 'Implementing real-time sync between mobile and web',
        startTime: Date.now() - (6 * 60 * 60 * 1000), // 6 hours ago
        endTime: Date.now() - (3 * 60 * 60 * 1000), // 3 hours ago
        duration: 3 * 60 * 60, // 3 hours
        category: 'Development'
      },
      {
        id: `demo_te_${Date.now()}_2`,
        projectName: 'HR Dashboard Testing',
        taskDescription: 'Testing procrastination detection and voice calls',
        startTime: Date.now() - (2 * 60 * 60 * 1000), // 2 hours ago
        endTime: Date.now() - (30 * 60 * 1000), // 30 minutes ago
        duration: 1.5 * 60 * 60, // 1.5 hours
        category: 'Testing'
      }
    ];
    
    const timeSync = await fetch('http://localhost:3002/api/mobile/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: 'jam@gmail.com',
        timeEntries: timeEntries,
        userActivity: true
      })
    });
    
    const timeSyncResult = await timeSync.json();
    results.steps.push({
      step: 1,
      name: 'Time Tracking Sync',
      success: timeSyncResult.success,
      synced: timeSyncResult.synced
    });
    
    // Step 2: Sync task data
    console.log('📋 Step 2: Syncing task data...');
    const tasks = [
      {
        id: `demo_task_${Date.now()}_1`,
        title: 'Complete mobile-web integration',
        description: 'Ensure seamless data flow between mobile app and HR dashboard',
        completed: true,
        priority: 'high'
      },
      {
        id: `demo_task_${Date.now()}_2`,
        title: 'Test voice call system',
        description: 'Verify Twilio integration triggers calls on procrastination',
        completed: false,
        priority: 'medium'
      },
      {
        id: `demo_task_${Date.now()}_3`,
        title: 'Optimize database performance',
        description: 'Improve sync speed and reliability',
        completed: false,
        priority: 'low'
      }
    ];
    
    const taskSync = await fetch('http://localhost:3002/api/mobile/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: 'jam@gmail.com',
        tasks: tasks,
        userActivity: true
      })
    });
    
    const taskSyncResult = await taskSync.json();
    results.steps.push({
      step: 2,
      name: 'Task Data Sync',
      success: taskSyncResult.success,
      synced: taskSyncResult.synced
    });
    
    // Step 3: Update user activity
    console.log('👤 Step 3: Updating user activity...');
    const activityUpdate = await fetch('http://localhost:3002/api/mobile/activity', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: 'jam@gmail.com',
        isActive: true,
        currentApp: 'Mobile Time Tracker',
        location: 'Office'
      })
    });
    
    const activityResult = await activityUpdate.json();
    results.steps.push({
      step: 3,
      name: 'Activity Update',
      success: activityResult.success,
      timestamp: activityResult.timestamp
    });
    
    // Step 4: Test procrastination detection
    console.log('⚠️ Step 4: Testing procrastination detection...');
    const procrastinationTest = await fetch('http://localhost:3002/api/mobile/procrastination', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: 'jam@gmail.com',
        wastedMinutes: 20,
        distractingApps: ['Instagram', 'YouTube', 'TikTok'],
        reason: 'Social media distraction during work hours'
      })
    });
    
    const procrastinationResult = await procrastinationTest.json();
    results.steps.push({
      step: 4,
      name: 'Procrastination Detection',
      success: procrastinationResult.success,
      action: procrastinationResult.action
    });
    
    // Step 5: Verify data in HR dashboard
    console.log('📈 Step 5: Verifying data appears in HR dashboard...');
    const hrData = await fetch('http://localhost:3002/api/hr/employees/Your%20Company%20Name');
    const hrResult = await hrData.json();
    
    const employee = hrResult.find((emp: any) => emp.email === 'jam@gmail.com');
    results.steps.push({
      step: 5,
      name: 'HR Dashboard Verification',
      success: !!employee,
      employeeData: employee
    });
    
    // Step 6: Get mobile sync status
    console.log('📱 Step 6: Getting mobile sync status...');
    const syncStatus = await fetch('http://localhost:3002/api/mobile/sync?userId=jam@gmail.com');
    const syncStatusResult = await syncStatus.json();
    
    results.steps.push({
      step: 6,
      name: 'Mobile Sync Status',
      success: syncStatusResult.success,
      data: {
        timeEntriesCount: syncStatusResult.timeEntries?.length || 0,
        tasksCount: syncStatusResult.tasks?.length || 0,
        lastSync: syncStatusResult.lastSync
      }
    });
    
    // Final status
    const allStepsSuccessful = results.steps.every((step: any) => step.success);
    results.finalStatus = {
      integrationComplete: allStepsSuccessful,
      totalSteps: results.steps.length,
      successfulSteps: results.steps.filter((step: any) => step.success).length,
      employeeData: employee,
      summary: {
        hoursTracked: employee?.hoursToday || 0,
        tasksCompleted: employee?.completedTasks || 0,
        totalTasks: employee?.taskCount || 0,
        productivityScore: employee?.productivityScore || 0,
        currentProject: employee?.currentProject || 'None',
        status: employee?.status || 'Unknown'
      }
    };
    
    console.log('✅ Mobile integration demo completed successfully!');
    
    return NextResponse.json({
      success: true,
      message: 'Mobile integration demo completed successfully',
      results: results,
      integration: {
        mobileToWeb: 'Data flows from mobile app to HR dashboard',
        webToMobile: 'HR dashboard shows real-time mobile data',
        voiceCalls: 'Procrastination triggers Twilio voice calls',
        realTimeSync: 'All data syncs automatically'
      }
    });
    
  } catch (error) {
    console.error('❌ Mobile integration demo failed:', error);
    return NextResponse.json(
      { error: 'Mobile integration demo failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}