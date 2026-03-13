import { NextRequest, NextResponse } from 'next/server';
import { updateEmployeeActivity } from '@/lib/database';

// PUT /api/employees/[id]/activity - Update employee activity status
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { isActive, totalTimeToday } = body;
    
    await updateEmployeeActivity(params.id, isActive, totalTimeToday);
    
    console.log(`✅ Updated activity for employee ${params.id}: ${isActive ? 'Active' : 'Inactive'}`);
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('❌ Error updating employee activity:', error);
    return NextResponse.json(
      { error: 'Failed to update employee activity' },
      { status: 500 }
    );
  }
}