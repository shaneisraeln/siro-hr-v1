import { Pool } from 'pg';

export interface EmployeeData {
  id: string;
  name: string;
  email: string;
  status: 'active' | 'idle' | 'offline';
  hoursToday: number;
  taskCompletionRate: number;
  profileInfo: {
    department?: string;
    position?: string;
    phoneNumber?: string;
    firmName: string;
  };
  currentProject?: string;
  lastActivity: Date;
}

export interface ProcrastinationReport {
  employeeId: string;
  employeeName: string;
  voiceAgentAlerts: number;
  appSwitchingBehavior: {
    productiveApps: string[];
    distractingApps: string[];
    switchCount: number;
  };
  timeWasted: number; // in minutes
  employeeResponses: {
    callsAnswered: number;
    callsIgnored: number;
    improvementAfterCall: boolean;
  };
}

export interface CompanyAnalytics {
  totalEmployees: number;
  activeEmployees: number;
  dailyProductivityStats: {
    averageHours: number;
    averageTaskCompletion: number;
    totalTimeWasted: number;
  };
  alertStatistics: {
    totalAlerts: number;
    alertsToday: number;
    responseRate: number;
  };
  weeklyTrends: {
    date: string;
    productivity: number;
    activeEmployees: number;
    alerts: number;
  }[];
}

export class NeonHRService {
  private pool: Pool;

  constructor(databaseUrl: string) {
    this.pool = new Pool({
      connectionString: databaseUrl.replace('sslmode=require&channel_binding=require', 'sslmode=require'),
      ssl: {
        rejectUnauthorized: false
      },
      max: 10,
      idleTimeoutMillis: 10000,
      connectionTimeoutMillis: 10000,
      statement_timeout: 30000,
      query_timeout: 30000,
    });

    this.pool.on('connect', () => {
      console.log('✅ NeonHRService connected to database');
    });

    this.pool.on('error', (err) => {
      console.error('❌ NeonHRService database error:', err);
    });
  }

  async getEmployees(companyName: string): Promise<EmployeeData[]> {
    const client = await this.pool.connect();
    
    try {
      console.log(`🔍 NeonHRService: Fetching employees for company: "${companyName}"`);
      
      // Query adapted for existing schema
      const query = `
        SELECT 
          u.*,
          COALESCE(
            (SELECT SUM(EXTRACT(EPOCH FROM (end_time - start_time))/3600) 
             FROM time_entries te 
             WHERE te.user_id = u.id 
             AND DATE(to_timestamp(te.start_time/1000)) = CURRENT_DATE), 0
          ) as hours_today,
          COALESCE(
            (SELECT COUNT(*) * 100 / GREATEST(COUNT(*), 1)
             FROM tasks t 
             WHERE t.user_id = u.id 
             AND t.completed = true 
             AND DATE(to_timestamp(t.created_at/1000)) = CURRENT_DATE), 0
          ) as task_completion_rate,
          COALESCE(
            (SELECT p.name 
             FROM projects p 
             JOIN time_entries te ON te.project_id = p.id 
             WHERE te.user_id = u.id 
             ORDER BY te.start_time DESC 
             LIMIT 1), 'No project'
          ) as current_project
        FROM users u
        WHERE u.firm_name ILIKE $1 OR u.name ILIKE $1 OR u.email ILIKE $1
        ORDER BY u.name
      `;
      
      const result = await client.query(query, [`%${companyName}%`]);
      
      const employees: EmployeeData[] = result.rows.map(row => ({
        id: row.id,
        name: row.name,
        email: row.email,
        status: this.determineEmployeeStatus(row),
        hoursToday: Math.round((row.hours_today || 0) * 100) / 100,
        taskCompletionRate: Math.round(row.task_completion_rate || 0),
        profileInfo: {
          department: row.department || 'Unknown',
          position: row.role || 'Employee',
          phoneNumber: row.phone_number,
          firmName: row.firm_name || companyName
        },
        currentProject: row.current_project,
        lastActivity: new Date(row.updated_at || row.created_at)
      }));

      console.log(`✅ NeonHRService: Found ${employees.length} employees`);
      return employees;
    } catch (error) {
      console.error('❌ NeonHRService: Error fetching employees:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  async getProcrastinationReports(companyName: string): Promise<ProcrastinationReport[]> {
    const client = await this.pool.connect();
    
    try {
      const query = `
        SELECT 
          u.id as employee_id,
          u.name as employee_name,
          COUNT(pr.*) as voice_agent_alerts,
          COALESCE(SUM(pr.time_wasted), 0) as total_time_wasted
        FROM users u
        LEFT JOIN procrastination_reports pr ON pr.user_id = u.id
        WHERE u.firm_name ILIKE $1
        AND (pr.created_at IS NULL OR DATE(to_timestamp(pr.created_at/1000)) = CURRENT_DATE)
        GROUP BY u.id, u.name
        ORDER BY total_time_wasted DESC
      `;
      
      const result = await client.query(query, [`%${companyName}%`]);
      
      return result.rows.map(row => ({
        employeeId: row.employee_id,
        employeeName: row.employee_name,
        voiceAgentAlerts: parseInt(row.voice_agent_alerts) || 0,
        appSwitchingBehavior: {
          productiveApps: [],
          distractingApps: [],
          switchCount: 0
        },
        timeWasted: parseInt(row.total_time_wasted) || 0,
        employeeResponses: {
          callsAnswered: 0,
          callsIgnored: 0,
          improvementAfterCall: false
        }
      }));
    } catch (error) {
      console.error('❌ NeonHRService: Error fetching procrastination reports:', error);
      return [];
    } finally {
      client.release();
    }
  }

  async getCompanyAnalytics(companyName: string): Promise<CompanyAnalytics> {
    const client = await this.pool.connect();
    
    try {
      const employeesQuery = `
        SELECT 
          COUNT(*) as total_employees,
          COUNT(CASE WHEN updated_at > NOW() - INTERVAL '1 hour' THEN 1 END) as active_employees
        FROM users 
        WHERE firm_name ILIKE $1
      `;
      
      const employeesResult = await client.query(employeesQuery, [`%${companyName}%`]);
      const employeeStats = employeesResult.rows[0];
      
      const productivityQuery = `
        SELECT 
          COALESCE(AVG(daily_hours), 0) as average_hours,
          COALESCE(AVG(completion_rate), 0) as average_task_completion,
          COALESCE(SUM(time_wasted), 0) as total_time_wasted
        FROM (
          SELECT 
            u.id,
            COALESCE(SUM(EXTRACT(EPOCH FROM (te.end_time - te.start_time))/3600), 0) as daily_hours,
            COALESCE(COUNT(CASE WHEN t.completed = true THEN 1 END) * 100.0 / NULLIF(COUNT(t.id), 0), 0) as completion_rate,
            COALESCE(SUM(pr.time_wasted), 0) as time_wasted
          FROM users u
          LEFT JOIN time_entries te ON te.user_id = u.id AND DATE(to_timestamp(te.start_time/1000)) = CURRENT_DATE
          LEFT JOIN tasks t ON t.user_id = u.id AND DATE(to_timestamp(t.created_at/1000)) = CURRENT_DATE
          LEFT JOIN procrastination_reports pr ON pr.user_id = u.id AND DATE(to_timestamp(pr.created_at/1000)) = CURRENT_DATE
          WHERE u.firm_name ILIKE $1
          GROUP BY u.id
        ) daily_stats
      `;
      
      const productivityResult = await client.query(productivityQuery, [`%${companyName}%`]);
      const productivityStats = productivityResult.rows[0];
      
      return {
        totalEmployees: parseInt(employeeStats.total_employees) || 0,
        activeEmployees: parseInt(employeeStats.active_employees) || 0,
        dailyProductivityStats: {
          averageHours: Math.round((productivityStats.average_hours || 0) * 100) / 100,
          averageTaskCompletion: Math.round(productivityStats.average_task_completion || 0),
          totalTimeWasted: Math.round(productivityStats.total_time_wasted || 0)
        },
        alertStatistics: {
          totalAlerts: 0,
          alertsToday: 0,
          responseRate: 0
        },
        weeklyTrends: []
      };
    } catch (error) {
      console.error('❌ NeonHRService: Error fetching company analytics:', error);
      return {
        totalEmployees: 0,
        activeEmployees: 0,
        dailyProductivityStats: {
          averageHours: 0,
          averageTaskCompletion: 0,
          totalTimeWasted: 0
        },
        alertStatistics: {
          totalAlerts: 0,
          alertsToday: 0,
          responseRate: 0
        },
        weeklyTrends: []
      };
    } finally {
      client.release();
    }
  }

  private determineEmployeeStatus(employeeRow: any): 'active' | 'idle' | 'offline' {
    const lastActivity = new Date(employeeRow.updated_at || employeeRow.created_at);
    const now = new Date();
    const minutesSinceActivity = (now.getTime() - lastActivity.getTime()) / (1000 * 60);
    
    if (minutesSinceActivity < 5) return 'active';
    if (minutesSinceActivity < 60) return 'idle';
    return 'offline';
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}

// Export singleton instance
const hrService = new NeonHRService(
  process.env.DATABASE_URL || 
  'postgresql://neondb_owner:npg_wD7HCEosz8Zx@ep-fancy-salad-adcbugax-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require'
);

export default hrService;