import { NextRequest, NextResponse } from 'next/server';
import { Pool } from 'pg';

// POST /api/mobile/activity - Update user activity from mobile app
export async function POST(request: NextRequest) {
  let client;
  
  try {
    const { userId, isActive, currentApp, location } = await request.json();
    
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_wD7HCEosz8Zx@ep-fancy-salad-adcbugax-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require',
      ssl: { rejectUnauthorized: false },
      max: 5,
      connectionTimeoutMillis: 10000,
    });

    client = await pool.connect();
    
    // Update user activity
    const updateResult = await client.query(`
      UPDATE users 
      SET updated_at = $1
      WHERE id = $2 OR email = $2
      RETURNING *
    `, [Date.now().toString(), userId]);
    
    if (updateResult.rows.length === 0) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }
    
    // Log activity for HR monitoring
    console.log(`📱 Mobile activity update: ${userId} - Active: ${isActive} - App: ${currentApp}`);
    
    client.release();
    await pool.end();
    
    return NextResponse.json({
      success: true,
      message: 'Activity updated successfully',
      timestamp: Date.now(),
      user: updateResult.rows[0]
    });
    
  } catch (error) {
    if (client) {
      try {
        client.release();
      } catch (releaseError) {
        // Ignore release errors
      }
    }
    
    console.error('❌ Mobile activity update failed:', error);
    return NextResponse.json(
      { error: 'Failed to update activity', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}