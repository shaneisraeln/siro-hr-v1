import { NextRequest, NextResponse } from 'next/server';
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
    
    // Search for users with names containing "pavithra" or similar
    const result = await client.query(`
      SELECT * FROM users 
      WHERE name ILIKE '%pavithra%' OR name ILIKE '%pavithrasee%' OR email ILIKE '%pavithra%'
      ORDER BY created_at DESC
    `);
    
    client.release();
    await pool.end();
    
    return NextResponse.json({
      found: result.rows.length > 0,
      count: result.rows.length,
      users: result.rows.map(user => ({
        id: user.id,
        name: user.name,
        email: user.email,
        phone_number: user.phone_number,
        firm_name: user.firm_name,
        created_at: user.created_at,
        updated_at: user.updated_at
      }))
    });
    
  } catch (error) {
    if (client) {
      try {
        client.release();
      } catch (releaseError) {
        // Ignore release errors
      }
    }
    
    console.error('❌ Find Pavithra failed:', error);
    return NextResponse.json(
      { error: 'Search failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  let client;
  
  try {
    const { userId, phoneNumber } = await request.json();
    
    if (!userId || !phoneNumber) {
      return NextResponse.json(
        { error: 'userId and phoneNumber are required' },
        { status: 400 }
      );
    }
    
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_wD7HCEosz8Zx@ep-fancy-salad-adcbugax-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require',
      ssl: { rejectUnauthorized: false },
      max: 1,
      connectionTimeoutMillis: 10000,
    });

    client = await pool.connect();
    
    // Update phone number for the specific user
    const result = await client.query(`
      UPDATE users 
      SET phone_number = $1, updated_at = $2
      WHERE id = $3 OR email = $3 OR name ILIKE $3
      RETURNING *
    `, [phoneNumber, Date.now().toString(), userId]);
    
    client.release();
    await pool.end();
    
    if (result.rows.length === 0) {
      return NextResponse.json({
        success: false,
        message: 'User not found'
      });
    }
    
    const updatedUser = result.rows[0];
    
    return NextResponse.json({
      success: true,
      message: 'Phone number updated successfully',
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        phone_number: updatedUser.phone_number,
        firm_name: updatedUser.firm_name
      }
    });
    
  } catch (error) {
    if (client) {
      try {
        client.release();
      } catch (releaseError) {
        // Ignore release errors
      }
    }
    
    console.error('❌ Update phone failed:', error);
    return NextResponse.json(
      { error: 'Update failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}