import { NextResponse } from 'next/server';
import { Pool } from 'pg';

export async function POST() {
  let client;
  
  try {
    console.log('🔧 Initializing database with sample data...');
    
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_wD7HCEosz8Zx@ep-fancy-salad-adcbugax-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require',
      ssl: { rejectUnauthorized: false },
      max: 1,
      connectionTimeoutMillis: 15000,
    });

    client = await pool.connect();
    
    // Check if users table exists
    const tableCheck = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'users'
      );
    `);
    
    if (!tableCheck.rows[0].exists) {
      return NextResponse.json(
        { error: 'Users table does not exist. Please run the database schema SQL first.' },
        { status: 400 }
      );
    }
    
    // Check if we already have users
    const userCount = await client.query('SELECT COUNT(*) as count FROM users');
    const existingUsers = parseInt(userCount.rows[0].count);
    
    if (existingUsers > 0) {
      console.log(`📊 Database already has ${existingUsers} users`);
      
      // Just update their activity timestamps to make them appear active
      await client.query(`
        UPDATE users SET 
          updated_at = CASE 
            WHEN name = 'John Smith' THEN NOW() - INTERVAL '2 minutes'
            WHEN name = 'Sarah Johnson' THEN NOW() - INTERVAL '5 minutes'
            WHEN name = 'Emily Davis' THEN NOW() - INTERVAL '1 minute'
            WHEN name = 'Alex Chen' THEN NOW() - INTERVAL '15 minutes'
            ELSE NOW() - INTERVAL '30 minutes'
          END
        WHERE company_name = 'Your Company Name'
      `);
      
      const updatedUsers = await client.query(`
        SELECT id, name, email, company_name, phone_number, updated_at 
        FROM users 
        WHERE company_name = 'Your Company Name' 
        ORDER BY name
      `);
      
      client.release();
      await pool.end();
      
      return NextResponse.json({
        success: true,
        message: `Updated ${existingUsers} existing users with fresh activity timestamps`,
        users: updatedUsers.rows,
        action: 'updated'
      });
    }
    
    // Insert sample users if none exist
    console.log('📝 Inserting sample users...');
    
    const insertResult = await client.query(`
      INSERT INTO users (name, email, company_name, phone_number, department, position, updated_at) VALUES
      ('John Smith', 'john@company.com', 'Your Company Name', process.env.TWILIO_FROM_NUMBER || '+1234567890', 'Engineering', 'Software Developer', NOW() - INTERVAL '2 minutes'),
      ('Sarah Johnson', 'sarah@company.com', 'Your Company Name', '+12534654394', 'Design', 'UI/UX Designer', NOW() - INTERVAL '5 minutes'),
      ('Alex Chen', 'alex@company.com', 'Your Company Name', '+12534654395', 'Marketing', 'Marketing Manager', NOW() - INTERVAL '15 minutes'),
      ('Emily Davis', 'emily@company.com', 'Your Company Name', '+12534654396', 'Engineering', 'Senior Developer', NOW() - INTERVAL '1 minute'),
      ('Michael Brown', 'michael@company.com', 'Your Company Name', '+12534654397', 'Sales', 'Sales Representative', NOW() - INTERVAL '30 minutes')
      ON CONFLICT (email) DO UPDATE SET
        company_name = EXCLUDED.company_name,
        phone_number = EXCLUDED.phone_number,
        updated_at = EXCLUDED.updated_at
      RETURNING id, name, email
    `);
    
    console.log(`✅ Inserted/updated ${insertResult.rows.length} users`);
    
    // Add some sample time entries for today
    await client.query(`
      INSERT INTO time_entries (user_id, start_time, end_time, duration, project_name, task_description, is_active) 
      SELECT 
        u.id,
        NOW() - INTERVAL '4 hours',
        NOW() - INTERVAL '1 hour',
        10800, -- 3 hours in seconds
        'Website Redesign',
        'Working on homepage layout',
        false
      FROM users u 
      WHERE u.email = 'john@company.com'
      ON CONFLICT DO NOTHING
    `);
    
    // Add sample tasks
    await client.query(`
      INSERT INTO tasks (user_id, title, description, completed, priority, due_date)
      SELECT 
        u.id,
        'Complete homepage design',
        'Finish the new homepage design mockups',
        true,
        'high',
        NOW() + INTERVAL '2 days'
      FROM users u 
      WHERE u.email = 'john@company.com'
      ON CONFLICT DO NOTHING
    `);
    
    const finalUsers = await client.query(`
      SELECT id, name, email, company_name, phone_number, updated_at 
      FROM users 
      WHERE company_name = 'Your Company Name' 
      ORDER BY name
    `);
    
    client.release();
    await pool.end();
    
    return NextResponse.json({
      success: true,
      message: 'Database initialized successfully with sample data',
      users: finalUsers.rows,
      action: 'created'
    });
    
  } catch (error) {
    if (client) {
      try {
        client.release();
      } catch (releaseError) {
        // Ignore release errors
      }
    }
    
    console.error('❌ Database initialization failed:', error);
    return NextResponse.json(
      { error: 'Failed to initialize database', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}