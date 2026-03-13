import { NextRequest, NextResponse } from 'next/server';
import hrService from '@/lib/neon-hr-service';

// GET /api/hr/procrastination/[company] - Get procrastination reports
export async function GET(
  request: NextRequest,
  { params }: { params: { company: string } }
) {
  try {
    const companyName = decodeURIComponent(params.company);
    console.log(`🔍 HR API: Fetching procrastination reports for: "${companyName}"`);
    
    const reports = await hrService.getProcrastinationReports(companyName);
    
    console.log(`✅ HR API: Returning ${reports.length} procrastination reports`);
    return NextResponse.json(reports);
  } catch (error) {
    console.error('❌ HR API: Error fetching procrastination reports:', error);
    return NextResponse.json(
      { error: 'Failed to fetch procrastination reports', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}