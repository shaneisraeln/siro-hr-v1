import { Pool } from 'pg';

// Neon database configuration - using your actual database with improved connection settings
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_wD7HCEosz8Zx@ep-fancy-salad-adcbugax-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require',
  ssl: {
    rejectUnauthorized: false
  },
  max: 10, // Reduced pool size
  idleTimeoutMillis: 10000, // Reduced idle timeout
  connectionTimeoutMillis: 10000, // Increased connection timeout
  statement_timeout: 30000, // 30 second statement timeout
  query_timeout: 30000, // 30 second query timeout
});

// Test database connection with better error handling
pool.on('connect', (client) => {
  console.log('✅ Connected to Neon database');
  // Set connection-level timeouts
  client.query('SET statement_timeout = 30000');
  client.query('SET lock_timeout = 10000');
});

pool.on('error', (err) => {
  console.error('❌ Database connection error:', err.message);
});

pool.on('acquire', () => {
  console.log('🔄 Database connection acquired from pool');
});

pool.on('release', () => {
  console.log('🔄 Database connection released back to pool');
});

export interface DbEmployee {
  id: string;
  name: string;
  email: string;
  firm_name: string;
  phone_number?: string;
  is_active: boolean;
  total_time_today: number; // in seconds
  completed_tasks: number;
  task_count: number;
  current_project?: string;
  last_activity: Date;
  created_at: Date;
  updated_at: Date;
  department?: string;
  position?: string;
}

export interface DbTimeEntry {
  id: string;
  employee_id: string;
  start_time: Date;
  end_time?: Date;
  duration: number; // in seconds
  project_name: string;
  task_description: string;
  is_active: boolean;
  created_at: Date;
}

export interface DbProject {
  id: string;
  name: string;
  firm_name: string;
  total_time: number; // in seconds
  employee_count: number;
  created_at: Date;
  updated_at: Date;
}

// Initialize database tables - check existing schema first
export async function initializeDatabase() {
  const client = await pool.connect();
  
  try {
    console.log('🔍 Checking existing database schema...');
    
    // Check if tables already exist
    const tablesResult = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_type = 'BASE TABLE'
    `);
    
    const existingTables = tablesResult.rows.map(row => row.table_name);
    console.log('📊 Existing tables:', existingTables);
    
    // Check if employees table exists and get its structure
    if (existingTables.includes('employees')) {
      const columnsResult = await client.query(`
        SELECT column_name, data_type 
        FROM information_schema.columns 
        WHERE table_name = 'employees' 
        AND table_schema = 'public'
      `);
      
      const existingColumns = columnsResult.rows.map(row => row.column_name);
      console.log('📋 Existing employee columns:', existingColumns);
      
      // Add missing columns if needed
      const requiredColumns = [
        { name: 'phone_number', type: 'VARCHAR(20)' },
        { name: 'is_active', type: 'BOOLEAN DEFAULT false' },
        { name: 'total_time_today', type: 'INTEGER DEFAULT 0' },
        { name: 'completed_tasks', type: 'INTEGER DEFAULT 0' },
        { name: 'task_count', type: 'INTEGER DEFAULT 0' },
        { name: 'current_project', type: 'VARCHAR(255)' },
        { name: 'last_activity', type: 'TIMESTAMP WITH TIME ZONE DEFAULT NOW()' },
        { name: 'department', type: 'VARCHAR(255)' },
        { name: 'position', type: 'VARCHAR(255)' }
      ];
      
      for (const column of requiredColumns) {
        if (!existingColumns.includes(column.name)) {
          try {
            await client.query(`ALTER TABLE employees ADD COLUMN ${column.name} ${column.type}`);
            console.log(`✅ Added column: ${column.name}`);
          } catch (error) {
            console.log(`⚠️ Column ${column.name} might already exist or error:`, error instanceof Error ? error.message : 'Unknown error');
          }
        }
      }
    } else {
      // Create employees table if it doesn't exist
      await client.query(`
        CREATE TABLE employees (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          name VARCHAR(255) NOT NULL,
          email VARCHAR(255) UNIQUE NOT NULL,
          firm_name VARCHAR(255) NOT NULL,
          phone_number VARCHAR(20),
          is_active BOOLEAN DEFAULT false,
          total_time_today INTEGER DEFAULT 0,
          completed_tasks INTEGER DEFAULT 0,
          task_count INTEGER DEFAULT 0,
          current_project VARCHAR(255),
          last_activity TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          department VARCHAR(255),
          position VARCHAR(255),
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
      `);
      console.log('✅ Created employees table');
    }

    // Create time_entries table if it doesn't exist
    if (!existingTables.includes('time_entries')) {
      await client.query(`
        CREATE TABLE time_entries (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
          start_time TIMESTAMP WITH TIME ZONE NOT NULL,
          end_time TIMESTAMP WITH TIME ZONE,
          duration INTEGER DEFAULT 0,
          project_name VARCHAR(255),
          task_description TEXT,
          is_active BOOLEAN DEFAULT true,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
      `);
      console.log('✅ Created time_entries table');
    }

    // Create projects table if it doesn't exist
    if (!existingTables.includes('projects')) {
      await client.query(`
        CREATE TABLE projects (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          name VARCHAR(255) NOT NULL,
          firm_name VARCHAR(255) NOT NULL,
          total_time INTEGER DEFAULT 0,
          employee_count INTEGER DEFAULT 0,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
      `);
      console.log('✅ Created projects table');
    }

    // Create indexes for better performance
    const indexes = [
      'CREATE INDEX IF NOT EXISTS idx_employees_firm_name ON employees(firm_name)',
      'CREATE INDEX IF NOT EXISTS idx_employees_email ON employees(email)',
      'CREATE INDEX IF NOT EXISTS idx_employees_is_active ON employees(is_active)',
      'CREATE INDEX IF NOT EXISTS idx_time_entries_employee_id ON time_entries(employee_id)',
      'CREATE INDEX IF NOT EXISTS idx_time_entries_start_time ON time_entries(start_time)',
      'CREATE INDEX IF NOT EXISTS idx_projects_firm_name ON projects(firm_name)'
    ];

    for (const indexQuery of indexes) {
      try {
        await client.query(indexQuery);
      } catch (error) {
        // Index might already exist, that's okay
      }
    }

    console.log('✅ Database schema check/initialization completed');
  } catch (error) {
    console.error('❌ Error initializing database:', error);
    throw error;
  } finally {
    client.release();
  }
}

// Get all employees for a firm with better error handling
export async function getEmployeesByFirm(firmName: string): Promise<DbEmployee[]> {
  const client = await pool.connect();
  
  try {
    console.log(`🔍 Querying employees for firm: "${firmName}"`);
    
    // Try exact match first
    let result = await client.query(
      'SELECT * FROM employees WHERE firm_name = $1 ORDER BY name',
      [firmName]
    );
    
    // If no results, try case-insensitive search
    if (result.rows.length === 0) {
      console.log(`🔍 No exact match, trying case-insensitive search...`);
      result = await client.query(
        'SELECT * FROM employees WHERE LOWER(firm_name) = LOWER($1) ORDER BY name',
        [firmName]
      );
    }
    
    // If still no results, try partial match
    if (result.rows.length === 0) {
      console.log(`🔍 No case-insensitive match, trying partial search...`);
      result = await client.query(
        'SELECT * FROM employees WHERE firm_name ILIKE $1 ORDER BY name',
        [`%${firmName}%`]
      );
    }
    
    console.log(`📊 Found ${result.rows.length} employees for firm "${firmName}"`);
    
    // Update last_activity for active employees
    if (result.rows.length > 0) {
      const activeEmployees = result.rows.filter(emp => emp.is_active);
      if (activeEmployees.length > 0) {
        await client.query(`
          UPDATE employees 
          SET last_activity = NOW() 
          WHERE id = ANY($1) AND is_active = true
        `, [activeEmployees.map(emp => emp.id)]);
      }
    }
    
    return result.rows;
  } catch (error) {
    console.error('❌ Error fetching employees:', error);
    throw error;
  } finally {
    client.release();
  }
}

// Add or update employee
export async function upsertEmployee(employee: Partial<DbEmployee>): Promise<DbEmployee> {
  const client = await pool.connect();
  
  try {
    const result = await client.query(`
      INSERT INTO employees (
        name, email, firm_name, phone_number, is_active, 
        total_time_today, completed_tasks, task_count, 
        current_project, last_activity
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      ON CONFLICT (email) 
      DO UPDATE SET 
        name = EXCLUDED.name,
        firm_name = EXCLUDED.firm_name,
        phone_number = EXCLUDED.phone_number,
        is_active = EXCLUDED.is_active,
        total_time_today = EXCLUDED.total_time_today,
        completed_tasks = EXCLUDED.completed_tasks,
        task_count = EXCLUDED.task_count,
        current_project = EXCLUDED.current_project,
        last_activity = EXCLUDED.last_activity,
        updated_at = NOW()
      RETURNING *
    `, [
      employee.name,
      employee.email,
      employee.firm_name,
      employee.phone_number,
      employee.is_active || false,
      employee.total_time_today || 0,
      employee.completed_tasks || 0,
      employee.task_count || 0,
      employee.current_project,
      employee.last_activity || new Date()
    ]);
    
    return result.rows[0];
  } catch (error) {
    console.error('Error upserting employee:', error);
    throw error;
  } finally {
    client.release();
  }
}

// Update employee activity status
export async function updateEmployeeActivity(
  employeeId: string, 
  isActive: boolean, 
  totalTimeToday?: number
): Promise<void> {
  const client = await pool.connect();
  
  try {
    await client.query(`
      UPDATE employees 
      SET is_active = $1, 
          total_time_today = COALESCE($2, total_time_today),
          last_activity = NOW(),
          updated_at = NOW()
      WHERE id = $3
    `, [isActive, totalTimeToday, employeeId]);
  } catch (error) {
    console.error('Error updating employee activity:', error);
    throw error;
  } finally {
    client.release();
  }
}

// Add time entry
export async function addTimeEntry(timeEntry: Partial<DbTimeEntry>): Promise<DbTimeEntry> {
  const client = await pool.connect();
  
  try {
    const result = await client.query(`
      INSERT INTO time_entries (
        employee_id, start_time, end_time, duration, 
        project_name, task_description, is_active
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `, [
      timeEntry.employee_id,
      timeEntry.start_time,
      timeEntry.end_time,
      timeEntry.duration || 0,
      timeEntry.project_name,
      timeEntry.task_description,
      timeEntry.is_active !== false
    ]);
    
    return result.rows[0];
  } catch (error) {
    console.error('Error adding time entry:', error);
    throw error;
  } finally {
    client.release();
  }
}

// Get time entries for employee
export async function getTimeEntriesForEmployee(
  employeeId: string, 
  startDate?: Date, 
  endDate?: Date
): Promise<DbTimeEntry[]> {
  const client = await pool.connect();
  
  try {
    let query = 'SELECT * FROM time_entries WHERE employee_id = $1';
    const params: any[] = [employeeId];
    
    if (startDate) {
      query += ' AND start_time >= $2';
      params.push(startDate);
    }
    
    if (endDate) {
      query += ` AND start_time <= $${params.length + 1}`;
      params.push(endDate);
    }
    
    query += ' ORDER BY start_time DESC';
    
    const result = await client.query(query, params);
    return result.rows;
  } catch (error) {
    console.error('Error fetching time entries:', error);
    throw error;
  } finally {
    client.release();
  }
}

// Get projects for firm
export async function getProjectsByFirm(firmName: string): Promise<DbProject[]> {
  const client = await pool.connect();
  
  try {
    const result = await client.query(
      'SELECT * FROM projects WHERE firm_name = $1 ORDER BY name',
      [firmName]
    );
    return result.rows;
  } catch (error) {
    console.error('Error fetching projects:', error);
    throw error;
  } finally {
    client.release();
  }
}

// Reset daily time for all employees (run this daily)
export async function resetDailyTime(): Promise<void> {
  const client = await pool.connect();
  
  try {
    await client.query(`
      UPDATE employees 
      SET total_time_today = 0, 
          completed_tasks = 0,
          updated_at = NOW()
    `);
    console.log('✅ Daily time reset completed');
  } catch (error) {
    console.error('Error resetting daily time:', error);
    throw error;
  } finally {
    client.release();
  }
}

export { pool };