import { NextRequest, NextResponse } from 'next/server';
import { Pool } from 'pg';

// Singleton pool for mobile sync
let mobilePool: Pool | null = null;

function getMobilePool() {
  if (!mobilePool) {
    mobilePool = new Pool({
      connectionString: process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_wD7HCEosz8Zx@ep-fancy-salad-adcbugax-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require',
      ssl: { rejectUnauthorized: false },
      max: 5,
      connectionTimeoutMillis: 10000,
    });
  }
  return mobilePool;
}

// POST /api/mobile/sync - Sync mobile app data with HR dashboard
export async function POST(request: NextRequest) {
  let client;
  
  try {
    const { userId, timeEntries, tasks, userActivity } = await request.json();
    
    const pool = getMobilePool();
    client = await pool.connect();
    
    // Get user info first
    const userResult = await client.query(`
      SELECT * FROM users WHERE id = $1 OR email = $1
    `, [userId]);
    
    if (userResult.rows.length === 0) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }
    
    const user = userResult.rows[0];
    console.log(`📱 Syncing data for user: ${user.name} (${user.id})`);
    
    // Update user activity timestamp
    if (userActivity) {
      await client.query(`
        UPDATE users 
        SET updated_at = $1
        WHERE id = $2
      `, [Date.now().toString(), user.id]);
      
      console.log(`📱 Updated activity timestamp for user: ${user.name}`);
    }
    
    let syncedTimeEntries = 0;
    let syncedTasks = 0;
    
    // Sync time entries from mobile app (adapted to existing schema)
    if (timeEntries && timeEntries.length > 0) {
      for (const entry of timeEntries) {
        try {
          // Generate ID if not provided
          const entryId = entry.id || `te_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
          
          await client.query(`
            INSERT INTO time_entries (
              id, user_id, project_id, category, description, 
              start_time, end_time, duration, created_at
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            ON CONFLICT (id) DO UPDATE SET
              end_time = EXCLUDED.end_time,
              duration = EXCLUDED.duration,
              description = EXCLUDED.description
          `, [
            entryId,
            user.id,
            'xu3zt5sfy', // Use existing project ID from database
            entry.category || entry.projectName || 'Work',
            entry.description || entry.taskDescription || 'Mobile time entry',
            entry.start_time || entry.startTime || Date.now(),
            entry.end_time || entry.endTime || Date.now(),
            entry.duration || 0,
            entry.created_at || entry.createdAt || Date.now()
          ]);
          
          syncedTimeEntries++;
        } catch (entryError) {
          console.error(`❌ Failed to sync time entry:`, entryError);
        }
      }
      
      console.log(`📱 Synced ${syncedTimeEntries} time entries for user: ${user.name}`);
    }
    
    // Sync tasks from mobile app (adapted to existing schema)
    if (tasks && tasks.length > 0) {
      for (const task of tasks) {
        try {
          // Generate ID if not provided
          const taskId = task.id || `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
          
          await client.query(`
            INSERT INTO tasks (
              id, user_id, title, description, project_id, 
              assignee, due_date, completed, priority, created_at
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
            ON CONFLICT (id) DO UPDATE SET
              completed = EXCLUDED.completed,
              description = EXCLUDED.description,
              priority = EXCLUDED.priority
          `, [
            taskId,
            user.id,
            task.title || task.name || 'Mobile Task',
            task.description || '',
            'xu3zt5sfy', // Use existing project ID from database
            user.email,
            task.due_date || task.dueDate || null,
            task.completed || false,
            task.priority || 'medium',
            task.created_at || task.createdAt || Date.now()
          ]);
          
          syncedTasks++;
        } catch (taskError) {
          console.error(`❌ Failed to sync task:`, taskError);
        }
      }
      
      console.log(`📱 Synced ${syncedTasks} tasks for user: ${user.name}`);
    }
    
    client.release();
    
    return NextResponse.json({
      success: true,
      message: 'Mobile data synced successfully',
      synced: {
        timeEntries: syncedTimeEntries,
        tasks: syncedTasks,
        userActivity: !!userActivity
      },
      user: {
        id: user.id,
        name: user.name,
        email: user.email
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
    
    console.error('❌ Mobile sync failed:', error);
    return NextResponse.json(
      { error: 'Failed to sync mobile data', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// GET /api/mobile/sync - Get user data for mobile app
export async function GET(request: NextRequest) {
  let client;
  
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    
    if (!userId) {
      return NextResponse.json(
        { error: 'userId parameter required' },
        { status: 400 }
      );
    }
    
    const pool = getMobilePool();
    client = await pool.connect();
    
    // Get user info
    const userResult = await client.query(`
      SELECT * FROM users WHERE id = $1 OR email = $1
    `, [userId]);
    
    if (userResult.rows.length === 0) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }
    
    const user = userResult.rows[0];
    
    // Get recent time entries
    const timeEntriesResult = await client.query(`
      SELECT * FROM time_entries 
      WHERE user_id = $1 
      ORDER BY start_time DESC 
      LIMIT 50
    `, [user.id]);
    
    // Get recent tasks
    const tasksResult = await client.query(`
      SELECT * FROM tasks 
      WHERE user_id = $1 
      ORDER BY created_at DESC 
      LIMIT 50
    `, [user.id]);
    
    client.release();
    
    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        firm_name: user.firm_name,
        role: user.role
      },
      timeEntries: timeEntriesResult.rows,
      tasks: tasksResult.rows,
      lastSync: new Date().toISOString()
    });
    
  } catch (error) {
    if (client) {
      try {
        client.release();
      } catch (releaseError) {
        // Ignore release errors
      }
    }
    
    console.error('❌ Mobile sync GET failed:', error);
    return NextResponse.json(
      { error: 'Failed to get mobile data', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}