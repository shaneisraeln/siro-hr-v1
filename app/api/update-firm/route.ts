import { NextRequest, NextResponse } from 'next/server';
import { Pool } from 'pg';

export async function POST(request: NextRequest) {
  let client;
  
  try {
    const { userId, firmName } = await request.json();
    
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_wD7HCEosz8Zx@ep-fancy-salad-adcbugax-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require',
      ssl: { rejectUnauthorized: false },
      max: 1,
      connectionTimeoutMillis: 10000,
    });

    client = await pool.connect();
    
    // Update user's firm name
    const updateQuery = `
      UPDATE users 
      SET firm_name = $1, updated_at = $2
      WHERE id = $3 OR email = $3 OR name = $3
      RETURNING *
    `;
    
    const result = await client.query(updateQuery, [firmName, Date.now().toString(), userId]);
    
    client.release();
    await pool.end();
    
    return NextResponse.json({
      success: true,
      updated: result.rows.length,
      users: result.rows
    });
    
  } catch (error) {
    if (client) {
      try {
        client.release();
      } catch (releaseError) {
        // Ignore release errors
      }
    }
    
    console.error('❌ Update firm failed:', error);
    return NextResponse.json({
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}