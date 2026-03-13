import { NextRequest, NextResponse } from 'next/server';
import hrService from '@/lib/neon-hr-service';

// GET /api/hr/analytics/[company] - Get company analytics
export async function GET(
  request: NextRequest,
  { params }: { params: { company: string } }
) {
  try {
    const companyName = decodeURIComponent(params.company);
    console.log(`🔍 HR API: Fetching analytics for: "${companyName}"`);
    
    const analytics = await hrService.getCompanyAnalytics(companyName);
    
    console.log(`✅ HR API: Returning company analytics`);
    return NextResponse.json(analytics);
  } catch (error) {
    console.error('❌ HR API: Error fetching analytics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}