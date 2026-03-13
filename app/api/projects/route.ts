import { NextRequest, NextResponse } from 'next/server';
import { getProjectsByFirm } from '@/lib/database';

// GET /api/projects?firmName=CompanyName
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const firmName = searchParams.get('firmName');
  
  if (!firmName) {
    return NextResponse.json(
      { error: 'firmName parameter is required' },
      { status: 400 }
    );
  }

  try {
    const projects = await getProjectsByFirm(firmName);
    
    // Convert to API format
    const apiProjects = projects.map(project => ({
      id: project.id,
      name: project.name,
      totalTime: project.total_time,
      employeeCount: project.employee_count
    }));

    return NextResponse.json(apiProjects);
  } catch (error) {
    console.error('❌ Error fetching projects:', error);
    return NextResponse.json(
      { error: 'Failed to fetch projects' },
      { status: 500 }
    );
  }
}