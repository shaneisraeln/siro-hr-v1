import { NextResponse } from 'next/server';
import { Pool } from 'pg';

export async function POST() {
  let client;
  
  try {
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_wD7HCEosz8Zx@ep-fancy-salad-adcbugax-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require',
      ssl: { rejectUnauthorized: false },
      max: 1,
      connectionTimeoutMillis: 10000,
    });

    client = await pool.connect();
    
    // Check if Jane already exists
    let userResult = await client.query(`
      SELECT * FROM users 
      WHERE name ILIKE '%jane%' 
      ORDER BY created_at DESC 
      LIMIT 1
    `);
    
    let user;
    if (userResult.rows.length === 0) {
      // Create Jane user
      const insertResult = await client.query(`
        INSERT INTO users (name, email, firm_name, phone_number, department, position, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, NOW(), $7)
        RETURNING *
      `, [
        'Jane',
        'jane@company.com',
        'Your Company Name',
        '+91 8015486108',
        'Development',
        'Software Developer',
        Date.now().toString()
      ]);
      user = insertResult.rows[0];
      console.log('✅ Created new user Jane');
    } else {
      user = userResult.rows[0];
      // Update Jane's phone number
      const updateResult = await client.query(`
        UPDATE users 
        SET phone_number = $1, updated_at = $2
        WHERE id = $3
        RETURNING *
      `, ['+91 8015486108', Date.now().toString(), user.id]);
      user = updateResult.rows[0];
      console.log('✅ Updated Jane\'s phone number');
    }
    
    client.release();
    await pool.end();

    return NextResponse.json({
      success: true,
      message: 'Jane user added/updated successfully',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone_number: user.phone_number,
        firm_name: user.firm_name,
        department: user.department,
        position: user.position
      },
      note: 'Jane is now in the system with phone number +91 8015486108. Note: Twilio trial accounts can only call verified numbers. To call this Indian number, you would need to either verify it in your Twilio console or upgrade to a paid account.'
    });
    
  } catch (error) {
    if (client) {
      try {
        client.release();
      } catch (releaseError) {
        // Ignore release errors
      }
    }
    
    console.error('❌ Failed to add Jane user:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to add Jane user', 
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}