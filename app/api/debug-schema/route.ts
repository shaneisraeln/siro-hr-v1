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
    
    // Check table structure
    const schemaQuery = `
      SELECT 
        table_name,
        column_name,
        data_type,
        is_nullable
      FROM information_schema.columns 
      WHERE table_name IN ('users', 'time_entries', 'tasks')
      ORDER BY table_name, ordinal_position
    `;
    
    const schemaResult = await client.query(schemaQuery);
    
    // Check sample data
    const usersQuery = `SELECT * FROM users LIMIT 2`;
    const usersResult = await client.query(usersQuery);
    
    const timeEntriesQuery = `SELECT * FROM time_entries LIMIT 2`;
    const timeEntriesResult = await client.query(timeEntriesQuery);
    
    client.release();
    await pool.end();
    
    return NextResponse.json({
      schema: schemaResult.rows,
      sampleUsers: usersResult.rows,
      sampleTimeEntries: timeEntriesResult.rows
    });
    
  } catch (error) {
    if (client) {
      try {
        client.release();
      } catch (releaseError) {
        // Ignore release errors
      }
    }
    
    console.error('❌ Debug schema failed:', error);
    return NextResponse.json({
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}