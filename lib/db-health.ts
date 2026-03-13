import { Pool } from 'pg';

// Singleton pool for health checks
let healthPool: Pool | null = null;

function getHealthPool() {
  if (!healthPool) {
    healthPool = new Pool({
      connectionString: process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_wD7HCEosz8Zx@ep-fancy-salad-adcbugax-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require',
      ssl: { rejectUnauthorized: false },
      max: 1,
      connectionTimeoutMillis: 3000,
      idleTimeoutMillis: 10000,
    });
  }
  return healthPool;
}

// Simple health check function with timeout
export async function checkDatabaseHealth(): Promise<{ 
  status: 'connected' | 'error', 
  message: string,
  employeeCount?: number,
  firms?: string[]
}> {
  let client: any;
  
  try {
    const pool = getHealthPool();

    // Set a timeout for the entire operation
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Database health check timeout')), 5000);
    });

    const healthCheckPromise = (async () => {
      client = await pool.connect();
      
      // Simple ping
      await client.query('SELECT 1 as ping');
      
      // Quick employee count
      let employeeCount = 0;
      let firms: string[] = [];
      
      try {
        const countResult = await client.query('SELECT COUNT(*) as count FROM users');
        employeeCount = parseInt(countResult.rows[0]?.count || '0');
        
        const firmsResult = await client.query('SELECT DISTINCT firm_name FROM users WHERE firm_name IS NOT NULL AND firm_name != \'\' LIMIT 5');
        firms = firmsResult.rows.map((row: any) => row.firm_name).filter(Boolean);
      } catch (tableError) {
        // Tables might not exist yet, that's okay
        console.log('Tables not found, will be created later');
      }
      
      client.release();
      
      return {
        status: 'connected' as const,
        message: 'Database connection successful',
        employeeCount,
        firms
      };
    })();

    return await Promise.race([healthCheckPromise, timeoutPromise]) as { 
      status: 'connected' | 'error', 
      message: string,
      employeeCount?: number,
      firms?: string[]
    };
    
  } catch (error) {
    if (client) {
      try {
        client.release();
      } catch (releaseError) {
        // Ignore release errors
      }
    }
    
    console.error('Database health check failed:', error);
    return {
      status: 'error',
      message: error instanceof Error ? error.message : 'Unknown database error'
    };
  }
}