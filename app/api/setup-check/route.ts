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
    
    // Check if all required tables exist
    const tableCheck = await client.query(`
      SELECT 
        EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'users') as users_exists,
        EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'time_entries') as time_entries_exists,
        EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'tasks') as tasks_exists,
        EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'projects') as projects_exists,
        EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'procrastination_reports') as procrastination_reports_exists
    `);
    
    const tables = tableCheck.rows[0];
    const allTablesExist = Object.values(tables).every(exists => exists);
    
    let userCount = 0;
    let sampleData = false;
    
    if (tables.users_exists) {
      const userCountResult = await client.query('SELECT COUNT(*) as count FROM users');
      userCount = parseInt(userCountResult.rows[0].count);
      sampleData = userCount > 0;
    }
    
    client.release();
    await pool.end();
    
    return NextResponse.json({
      database_connected: true,
      tables_exist: allTablesExist,
      tables: tables,
      user_count: userCount,
      sample_data: sampleData,
      ready: allTablesExist && sampleData,
      message: allTablesExist && sampleData 
        ? 'Database is fully set up and ready!' 
        : allTablesExist 
          ? 'Tables exist but no sample data found. Run Quick Setup to add sample employees.'
          : 'Database tables not found. Please run the database-schema.sql in your Neon console first.'
    });
    
  } catch (error) {
    if (client) {
      try {
        client.release();
      } catch (releaseError) {
        // Ignore release errors
      }
    }
    
    console.error('❌ Setup check failed:', error);
    return NextResponse.json({
      database_connected: false,
      tables_exist: false,
      ready: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      message: 'Database connection failed. Check your connection string and ensure the database is accessible.'
    }, { status: 500 });
  }
}