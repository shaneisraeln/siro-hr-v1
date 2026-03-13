const { Pool } = require('pg');

// Test script to verify Neon database connection
const pool = new Pool({
  connectionString: 'postgresql://neondb_owner:npg_wD7HCEosz8Zx@ep-fancy-salad-adcbugax-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require',
  ssl: {
    rejectUnauthorized: false
  },
  max: 5,
  connectionTimeoutMillis: 10000,
  idleTimeoutMillis: 10000,
});

async function testConnection() {
  console.log('🔍 Testing Neon database connection...');
  
  try {
    const client = await pool.connect();
    console.log('✅ Connected to Neon database successfully!');
    
    // Test basic query
    const result = await client.query('SELECT NOW() as current_time, version() as db_version');
    console.log('📊 Database info:', result.rows[0]);
    
    // Check existing tables
    const tablesResult = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_type = 'BASE TABLE'
      ORDER BY table_name
    `);
    
    console.log('📋 Existing tables:', tablesResult.rows.map(row => row.table_name));
    
    // Check if users table exists and show sample data
    if (tablesResult.rows.some(row => row.table_name === 'users')) {
      const usersResult = await client.query('SELECT COUNT(*) as count FROM users');
      console.log(`👥 Total users in database: ${usersResult.rows[0].count}`);
      
      // Show sample users
      const sampleResult = await client.query('SELECT name, email, company_name FROM users LIMIT 5');
      console.log('📝 Sample users:');
      sampleResult.rows.forEach((user, index) => {
        console.log(`  ${index + 1}. ${user.name} (${user.email}) - ${user.company_name || 'No company'}`);
      });
      
      // Show distinct company names
      const companiesResult = await client.query('SELECT DISTINCT company_name FROM users WHERE company_name IS NOT NULL');
      console.log('🏢 Companies in database:', companiesResult.rows.map(row => row.company_name));
    } else {
      console.log('⚠️ No users table found - check your mobile app database schema');
    }
    
    client.release();
    console.log('✅ Database test completed successfully!');
    
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    console.error('Full error:', error);
  } finally {
    await pool.end();
  }
}

testConnection();