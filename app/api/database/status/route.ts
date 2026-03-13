import { NextResponse } from 'next/server';
import { checkDatabaseHealth } from '@/lib/db-health';

export async function GET() {
  try {
    const healthResult = await checkDatabaseHealth();
    
    if (healthResult.status === 'connected') {
      return NextResponse.json({
        status: 'connected',
        employeeCount: healthResult.employeeCount || 0,
        firms: healthResult.firms || [],
        timestamp: new Date().toISOString(),
        message: healthResult.message
      });
    } else {
      return NextResponse.json(
        { 
          status: 'error', 
          error: healthResult.message,
          timestamp: new Date().toISOString()
        },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('❌ Database status check failed:', error);
    return NextResponse.json(
      { 
        status: 'error', 
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    );
  }
}