import { NextRequest, NextResponse } from 'next/server';
import { Pool } from 'pg';
import { getCachedEmployees, setCachedEmployees, getDefaultEmployee } from '@/lib/employee-cache';

// Create a singleton pool to avoid connection issues
let pool: Pool | null = null;

function getPool() {
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_wD7HCEosz8Zx@ep-fancy-salad-adcbugax-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require',
      ssl: { rejectUnauthorized: false },
      max: 3, // Reduced pool size
      connectionTimeoutMillis: 5000,
      idleTimeoutMillis: 30000,
    });
  }
  return pool;
}

// GET /api/hr/employees/[company] - Get all employees directly from database
export async function GET(
  request: NextRequest,
  { params }: { params: { company: string } }
) {
  let client: any;
  
  try {
    const companyName = decodeURIComponent(params.company);
    console.log(`🔍 HR API: Fetching employees for company: "${companyName}"`);
    
    // Check for cache bypass parameter
    const { searchParams } = new URL(request.url);
    const bypassCache = searchParams.get('nocache') === 'true';
    
    // Try to get cached data first (unless bypassed)
    if (!bypassCache) {
      const cachedEmployees = getCachedEmployees();
      if (cachedEmployees.length > 0) {
        return NextResponse.json(cachedEmployees);
      }
    }
    
    // Set a timeout for database operations
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Database query timeout')), 8000);
    });
    
    const queryPromise = (async () => {
      // Use the same connection approach as test-users
      const pool = new Pool({
        connectionString: process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_wD7HCEosz8Zx@ep-fancy-salad-adcbugax-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require',
        ssl: { rejectUnauthorized: false },
        max: 1,
        connectionTimeoutMillis: 10000,
      });
      
      client = await pool.connect();
      
      // Simple query that works with the actual database schema
      const query = `
        SELECT 
          u.*
        FROM users u
        WHERE ($1 = 'all') OR (u.firm_name ILIKE '%' || $1 || '%') OR (u.name ILIKE '%' || $1 || '%') OR (u.email ILIKE '%' || $1 || '%') OR ($1 = 'Your Company Name')
        ORDER BY u.name
        LIMIT 50
      `;
      
      const result = await client.query(query, [companyName]);
      console.log(`📊 Database query returned ${result.rows.length} users`);
      
      // Convert to dashboard format - adapted for existing schema with real data
      const dashboardEmployees = result.rows.map((row: any) => {
        const minutesSinceUpdate = row.updated_at ? (Date.now() - parseInt(row.updated_at)) / (1000 * 60) : 999;
        let status = 'offline';
        if (minutesSinceUpdate < 5) status = 'active';
        else if (minutesSinceUpdate < 60) status = 'idle';
        
        return {
          id: row.id,
          name: row.name,
          email: row.email,
          isActive: status === 'active',
          totalTimeToday: 0, // Will be calculated separately
          completedTasks: 0, // Will be calculated separately
          taskCount: 0, // Will be calculated separately
          currentProject: 'No project', // Will be calculated separately
          lastActivity: row.updated_at ? parseInt(row.updated_at) : Date.now(),
          phoneNumber: row.phone_number || '',
          department: 'Unknown',
          position: row.role || 'Employee',
          status: status,
          hoursToday: 0, // Will be calculated separately
          productivityScore: 0 // Will be calculated separately
        };
      });

      client.release();
      await pool.end();
      
      // Cache the results
      if (dashboardEmployees.length > 0) {
        setCachedEmployees(dashboardEmployees);
        return dashboardEmployees;
      } else {
        // If no employees found, return default employee
        const defaultEmployee = getDefaultEmployee();
        console.log('📦 No employees found, returning default employee');
        return [defaultEmployee];
      }
    })();

    const dashboardEmployees = await Promise.race([queryPromise, timeoutPromise]) as any[];

    console.log(`✅ HR API: Returning ${dashboardEmployees.length} employees`);
    return NextResponse.json(dashboardEmployees);
    
  } catch (error) {
    if (client) {
      try {
        client.release();
      } catch (releaseError) {
        // Ignore release errors
      }
    }
    
    console.error('❌ HR API: Error fetching employees:', error);
    
    // Return default employee data if database fails
    const defaultEmployee = getDefaultEmployee();
    console.log('📦 Returning default employee data due to database error');
    
    return NextResponse.json([defaultEmployee]);
  }
}