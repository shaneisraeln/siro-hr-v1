import { NextRequest, NextResponse } from 'next/server';
import { Pool } from 'pg';

export async function POST(request: NextRequest) {
  let client;
  
  try {
    const { phoneNumber } = await request.json();
    
    if (!phoneNumber) {
      return NextResponse.json(
        { error: 'phoneNumber is required' },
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
    
    // Update Pavi's phone number
    const result = await client.query(`
      UPDATE users 
      SET phone_number = $1, updated_at = $2
      WHERE name ILIKE '%pavi%'
      RETURNING *
    `, [phoneNumber, Date.now().toString()]);
    
    client.release();
    await pool.end();
    
    if (result.rows.length === 0) {
      return NextResponse.json({
        success: false,
        message: 'Pavi not found'
      });
    }
    
    const updatedPavi = result.rows[0];
    
    return NextResponse.json({
      success: true,
      message: 'Pavi phone number updated successfully',
      user: {
        id: updatedPavi.id,
        name: updatedPavi.name,
        email: updatedPavi.email,
        phone_number: updatedPavi.phone_number,
        firm_name: updatedPavi.firm_name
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
    
    console.error('❌ Update Pavi phone failed:', error);
    return NextResponse.json(
      { error: 'Update failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}