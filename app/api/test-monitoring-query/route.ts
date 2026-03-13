import { NextResponse } from 'next/server';
import { Pool } from 'pg';

export async function GET() {
  let client;
  
  try {
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_wD7HCEosz8Zx@ep-fancy-salad-adcbugax-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require',
      ssl: { rejectUnauthorized: false },
      max: 1,
      connectionTimeoutMillis: 10000,
    });

    client = await pool.connect();
    
    // Test the monitoring query
    const query = `
      SELECT 
        u.id,
        u.name,
        u.email,
        u.firm_name,
        u.phone_number,
        u.updated_at,
        EXTRACT(EPOCH FROM (NOW() - to_timestamp(u.updated_at/1000))) / 60 as minutes_inactive
      FROM users u
      WHERE u.firm_name IS NOT NULL AND u.firm_name != ''
      AND u.phone_number IS NOT NULL AND u.phone_number != ''
      ORDER BY u.updated_at DESC
    `;
    
    const result = await client.query(query);
    
    client.release();
    await pool.end();
    
    const employees = result.rows.map(row => ({
      id: row.id,
      name: row.name,
      email: row.email,
      firm_name: row.firm_name,
      phone_number: row.phone_number,
      updated_at: row.updated_at,
      minutes_inactive: Math.round(row.minutes_inactive),
      needs_call: row.minutes_inactive >= 10
    }));
    
    return NextResponse.json({
      success: true,
      message: 'Monitoring query test completed',
      employeesFound: result.rows.length,
      employees: employees,
      procrastinatingEmployees: employees.filter(emp => emp.needs_call)
    });
    
  } catch (error) {
    if (client) {
      try {
        client.release();
      } catch (releaseError) {
        // Ignore release errors
      }
    }
    
    console.error('❌ Monitoring query test failed:', error);
    return NextResponse.json(
      { error: 'Query test failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}