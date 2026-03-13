import { NextResponse } from 'next/server';
import { Pool } from 'pg';

export async function POST() {
  let client;
  
  try {
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_wD7HCEosz8Zx@ep-fancy-salad-adcbugax-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require',
      ssl: { rejectUnauthorized: false },
      max: 5,
      connectionTimeoutMillis: 10000,
    });

    client = await pool.connect();
    
    // Check if projects table exists
    const tableCheck = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'projects'
      );
    `);
    
    if (!tableCheck.rows[0].exists) {
      // Create projects table if it doesn't exist
      await client.query(`
        CREATE TABLE projects (
          id VARCHAR(255) PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          description TEXT,
          created_at BIGINT DEFAULT EXTRACT(EPOCH FROM NOW()) * 1000,
          updated_at BIGINT DEFAULT EXTRACT(EPOCH FROM NOW()) * 1000
        )
      `);
      console.log('✅ Created projects table');
    }
    
    // Insert default projects
    const defaultProjects = [
      {
        id: 'default_project',
        name: 'General Work',
        description: 'Default project for general work activities'
      },
      {
        id: 'hr_dashboard_project',
        name: 'HR Dashboard Integration',
        description: 'Mobile and web application integration project'
      },
      {
        id: 'twilio_integration',
        name: 'Twilio Voice Integration',
        description: 'Voice call system for productivity monitoring'
      },
      {
        id: 'mobile_app_testing',
        name: 'Mobile App Testing',
        description: 'Testing and validation of mobile application features'
      }
    ];
    
    let createdProjects = 0;
    for (const project of defaultProjects) {
      try {
        await client.query(`
          INSERT INTO projects (id, name, description, created_at, updated_at)
          VALUES ($1, $2, $3, $4, $5)
          ON CONFLICT (id) DO UPDATE SET
            name = EXCLUDED.name,
            description = EXCLUDED.description,
            updated_at = EXCLUDED.updated_at
        `, [
          project.id,
          project.name,
          project.description,
          Date.now(),
          Date.now()
        ]);
        createdProjects++;
      } catch (projectError) {
        console.error(`Failed to create project ${project.id}:`, projectError);
      }
    }
    
    // Get all projects
    const projectsResult = await client.query('SELECT * FROM projects ORDER BY name');
    
    client.release();
    await pool.end();
    
    return NextResponse.json({
      success: true,
      message: `Setup completed: ${createdProjects} projects ready`,
      projects: projectsResult.rows
    });
    
  } catch (error) {
    if (client) {
      try {
        client.release();
      } catch (releaseError) {
        // Ignore release errors
      }
    }
    
    console.error('❌ Setup projects failed:', error);
    return NextResponse.json(
      { error: 'Failed to setup projects', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}