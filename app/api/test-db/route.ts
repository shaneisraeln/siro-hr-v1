import { NextResponse } from 'next/server';
import { Pool } from 'pg';

export async function GET() {
  let client;
  
  try {
    console.log('🔍 Testing database connection...');
    
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_wD7HCEosz8Zx@ep-fancy-salad-adcbugax-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require',
      ssl: { rejectUnauthorized: false },
      max: 1,
      connectionTimeoutMillis: 10000,
    });

    client = await pool.connect();
    
    // Test basic connection
    const pingResult = await client.query('SELECT NOW() as current_time');
    console.log('✅ Database ping successful:', pingResult.rows[0]);
    
    // Check if users table exists
    const tableCheck = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'users'
      );
    `);
    
    const usersTableExists = tableCheck.rows[0].exists;
    console.log('📋 Users table exists:', usersTableExists);
    
    let users = [];
    if (usersTableExists) {
      const usersResult = await client.query('SELECT id, name, email, company_name, phone_number FROM users LIMIT 10');
      users = usersResult.rows;
      console.log(`👥 Found ${users.length} users in database`);
    }
    
    client.release();
    await pool.end();
    
    return NextResponse.json({
      success: true,
      message: 'Database connection successful',
      usersTableExists,
      userCount: users.length,
      users: users.map(u => ({
        id: u.id,
        name: u.name,
        email: u.email,
        company: u.company_name,
        phone: u.phone_number
      })),
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    if (client) {
      try {
        client.release();
      } catch (releaseError) {
        // Ignore release errors
      }
    }
    
    console.error('❌ Database test failed:', error);
    return NextResponse.json(
      { 
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    );
  }
}