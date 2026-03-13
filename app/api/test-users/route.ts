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
    
    // Simple query to get all users
    const result = await client.query('SELECT * FROM users ORDER BY name');
    
    client.release();
    await pool.end();
    
    return NextResponse.json({
      success: true,
      count: result.rows.length,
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
    
    console.error('❌ Test users failed:', error);
    return NextResponse.json({
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}