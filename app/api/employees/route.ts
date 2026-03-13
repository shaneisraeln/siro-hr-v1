import { NextRequest, NextResponse } from 'next/server';
import { getEmployeesByFirm, upsertEmployee, initializeDatabase } from '@/lib/database';

// Initialize database on first request
let dbInitialized = false;

async function ensureDbInitialized() {
  if (!dbInitialized) {
    try {
      await initializeDatabase();
      dbInitialized = true;
    } catch (error) {
      console.error('Failed to initialize database:', error);
    }
  }
}

// GET /api/employees?firmName=CompanyName
export async function GET(request: NextRequest) {
  await ensureDbInitialized();
  
  const { searchParams } = new URL(request.url);
  const firmName = searchParams.get('firmName');
  
  if (!firmName) {
    return NextResponse.json(
      { error: 'firmName parameter is required' },
      { status: 400 }
    );
  }

  try {
    console.log(`🔍 Fetching employees for firm: "${firmName}"`);
    const employees = await getEmployeesByFirm(firmName);
    
    // Convert to API format
    const apiEmployees = employees.map((emp: any) => ({
      id: emp.id,
      name: emp.name,
      email: emp.email,
      isActive: emp.is_active,
      totalTimeToday: emp.total_time_today,
      completedTasks: emp.completed_tasks,
      taskCount: emp.task_count,
      currentProject: emp.current_project,
      lastActivity: emp.last_activity?.getTime(),
      phoneNumber: emp.phone_number
    }));

    console.log(`✅ Found ${apiEmployees.length} employees`);
    return NextResponse.json(apiEmployees);
  } catch (error) {
    console.error('❌ Error fetching employees:', error);
    return NextResponse.json(
      { error: 'Failed to fetch employees' },
      { status: 500 }
    );
  }
}

// POST /api/employees - Add or update employee
export async function POST(request: NextRequest) {
  await ensureDbInitialized();
  
  try {
    const body = await request.json();
    
    const employee = await upsertEmployee({
      name: body.name,
      email: body.email,
      firm_name: body.firmName,
      phone_number: body.phoneNumber,
      is_active: body.isActive || false,
      total_time_today: body.totalTimeToday || 0,
      completed_tasks: body.completedTasks || 0,
      task_count: body.taskCount || 0,
      current_project: body.currentProject,
      last_activity: body.lastActivity ? new Date(body.lastActivity) : new Date()
    });

    console.log(`✅ Employee upserted: ${employee.name} (${employee.email})`);
    
    return NextResponse.json({
      id: employee.id,
      name: employee.name,
      email: employee.email,
      isActive: employee.is_active,
      totalTimeToday: employee.total_time_today,
      completedTasks: employee.completed_tasks,
      taskCount: employee.task_count,
      currentProject: employee.current_project,
      lastActivity: employee.last_activity?.getTime(),
      phoneNumber: employee.phone_number
    });
  } catch (error) {
    console.error('❌ Error creating/updating employee:', error);
    return NextResponse.json(
      { error: 'Failed to create/update employee' },
      { status: 500 }
    );
  }
}