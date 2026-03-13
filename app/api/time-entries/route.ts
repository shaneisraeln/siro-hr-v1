import { NextRequest, NextResponse } from 'next/server';
import { addTimeEntry, getTimeEntriesForEmployee } from '@/lib/database';

// GET /api/time-entries?employeeId=xxx&startDate=xxx&endDate=xxx
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const employeeId = searchParams.get('employeeId');
  const startDate = searchParams.get('startDate');
  const endDate = searchParams.get('endDate');
  
  if (!employeeId) {
    return NextResponse.json(
      { error: 'employeeId parameter is required' },
      { status: 400 }
    );
  }

  try {
    const timeEntries = await getTimeEntriesForEmployee(
      employeeId,
      startDate ? new Date(parseInt(startDate)) : undefined,
      endDate ? new Date(parseInt(endDate)) : undefined
    );
    
    // Convert to API format
    const apiTimeEntries = timeEntries.map(entry => ({
      id: entry.id,
      employeeId: entry.employee_id,
      startTime: entry.start_time.getTime(),
      endTime: entry.end_time?.getTime(),
      duration: entry.duration,
      projectName: entry.project_name,
      taskDescription: entry.task_description,
      isActive: entry.is_active
    }));

    return NextResponse.json(apiTimeEntries);
  } catch (error) {
    console.error('❌ Error fetching time entries:', error);
    return NextResponse.json(
      { error: 'Failed to fetch time entries' },
      { status: 500 }
    );
  }
}

// POST /api/time-entries - Add new time entry
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const timeEntry = await addTimeEntry({
      employee_id: body.employeeId,
      start_time: new Date(body.startTime),
      end_time: body.endTime ? new Date(body.endTime) : undefined,
      duration: body.duration || 0,
      project_name: body.projectName,
      task_description: body.taskDescription,
      is_active: body.isActive !== false
    });

    console.log(`✅ Time entry added for employee ${body.employeeId}`);
    
    return NextResponse.json({
      id: timeEntry.id,
      employeeId: timeEntry.employee_id,
      startTime: timeEntry.start_time.getTime(),
      endTime: timeEntry.end_time?.getTime(),
      duration: timeEntry.duration,
      projectName: timeEntry.project_name,
      taskDescription: timeEntry.task_description,
      isActive: timeEntry.is_active
    });
  } catch (error) {
    console.error('❌ Error adding time entry:', error);
    return NextResponse.json(
      { error: 'Failed to add time entry' },
      { status: 500 }
    );
  }
}