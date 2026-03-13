import { NextResponse } from 'next/server';

export async function POST() {
  try {
    // Test mobile sync with sample data
    const testSyncData = {
      userId: 'user_1',
      timeEntries: [
        {
          id: `te_${Date.now()}_1`,
          category: 'Development',
          description: 'Working on mobile integration',
          start_time: Date.now() - 3600000, // 1 hour ago
          end_time: Date.now(),
          duration: 3600, // 1 hour in seconds
          created_at: Date.now()
        },
        {
          id: `te_${Date.now()}_2`,
          category: 'Testing',
          description: 'Testing HR dashboard sync',
          start_time: Date.now() - 7200000, // 2 hours ago
          end_time: Date.now() - 3600000, // 1 hour ago
          duration: 3600, // 1 hour in seconds
          created_at: Date.now()
        }
      ],
      tasks: [
        {
          id: `task_${Date.now()}_1`,
          title: 'Complete mobile integration',
          description: 'Sync mobile app data with HR dashboard',
          completed: false,
          priority: 'high',
          created_at: Date.now()
        },
        {
          id: `task_${Date.now()}_2`,
          title: 'Fix database sync issues',
          description: 'Ensure all tables are properly populated',
          completed: true,
          priority: 'medium',
          created_at: Date.now()
        }
      ],
      userActivity: {
        lastActive: Date.now(),
        status: 'active'
      }
    };

    // Call the mobile sync API
    const syncResponse = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/mobile/sync`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testSyncData)
    });

    const syncResult = await syncResponse.json();

    if (!syncResponse.ok) {
      throw new Error(`Sync failed: ${syncResult.error}`);
    }

    return NextResponse.json({
      success: true,
      message: 'Test mobile sync completed successfully',
      syncResult,
      testData: testSyncData
    });

  } catch (error) {
    console.error('❌ Test mobile sync failed:', error);
    return NextResponse.json(
      { 
        error: 'Test mobile sync failed', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'Test mobile sync endpoint',
    usage: 'POST to this endpoint to test mobile sync with sample data'
  });
}