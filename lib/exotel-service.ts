import { Pool } from 'pg';

export interface ExotelConfig {
  accountSid: string;
  apiKey: string;
  apiToken: string;
  subdomain: string;
  fromNumber: string;
}

export interface CallResult {
  success: boolean;
  callSid?: string;
  error?: string;
  employeeName: string;
  phoneNumber: string;
}

export class ExotelVoiceService {
  private config: ExotelConfig;
  private pool: Pool;
  private monitoringInterval: NodeJS.Timeout | null = null;

  constructor(config: ExotelConfig) {
    this.config = config;
    this.pool = new Pool({
      connectionString: process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_wD7HCEosz8Zx@ep-fancy-salad-adcbugax-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require',
      ssl: { rejectUnauthorized: false },
      max: 5,
      connectionTimeoutMillis: 10000,
    });
  }

  // Start monitoring employee activity
  startMonitoring(intervalMinutes: number = 2) {
    console.log(`🔍 Starting employee activity monitoring every ${intervalMinutes} minutes`);
    
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
    }

    this.monitoringInterval = setInterval(async () => {
      await this.checkEmployeeActivity();
    }, intervalMinutes * 60 * 1000);

    // Run initial check
    this.checkEmployeeActivity();
  }

  // Stop monitoring
  stopMonitoring() {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
      console.log('⏹️ Stopped employee activity monitoring');
    }
  }
  // Check all employees for procrastination
  private async checkEmployeeActivity() {
    const client = await this.pool.connect();
    
    try {
      console.log('🔍 Checking employee activity for procrastination...');

      // Get employees who might be procrastinating
      const query = `
        SELECT 
          u.id,
          u.name,
          u.email,
          u.firm_name,
          u.phone_number,
          u.updated_at
        FROM users u
        WHERE u.firm_name IS NOT NULL AND u.firm_name != ''
        AND u.phone_number IS NOT NULL AND u.phone_number != ''
        ORDER BY u.updated_at DESC
      `;

      const result = await client.query(query);
      
      for (const employee of result.rows) {
        await this.evaluateEmployeeForCall(employee);
      }

    } catch (error) {
      console.error('❌ Error checking employee activity:', error);
    } finally {
      client.release();
    }
  }

  // Evaluate if an employee needs a call
  private async evaluateEmployeeForCall(employee: any) {
    // Calculate minutes inactive from updated_at timestamp
    const lastUpdate = new Date(parseInt(employee.updated_at));
    const now = new Date();
    const minutesInactive = (now.getTime() - lastUpdate.getTime()) / (1000 * 60);
    
    // For now, assume no time wasted (can be enhanced later)
    const timeWastedToday = 0;
    
    // For now, assume no recent calls (can be enhanced later)
    const minutesSinceLastCall = 999;

    // Procrastination thresholds
    const INACTIVITY_THRESHOLD = 10; // 10 minutes of inactivity
    const TIME_WASTE_THRESHOLD = 15; // 15 minutes wasted today
    const CALL_COOLDOWN = 30; // 30 minutes between calls

    console.log(`📊 Employee ${employee.name}: ${minutesInactive.toFixed(1)}min inactive, ${timeWastedToday}min wasted today, ${minutesSinceLastCall.toFixed(1)}min since last call`);

    // Check if employee needs a call
    const needsCall = (
      minutesInactive >= INACTIVITY_THRESHOLD &&
      minutesSinceLastCall >= CALL_COOLDOWN
    );

    if (needsCall) {
      console.log(`🚨 Employee ${employee.name} needs productivity call!`);
      
      if (employee.phone_number) {
        console.log(`📞 Calling ${employee.name} at ${employee.phone_number} via Exotel`);
        await this.makeProductivityCall(employee);
      } else {
        console.log(`⚠️ No phone number available for ${employee.name}`);
      }
    }
  }
  // Make a productivity call to an employee using Exotel
  async makeProductivityCall(employee: any): Promise<CallResult> {
    try {
      console.log(`📞 Making Exotel productivity call to ${employee.name} (${employee.phone_number})`);

      // Exotel API endpoint
      const exotelUrl = `https://${this.config.subdomain}.exotel.com/v1/Accounts/${this.config.accountSid}/Calls/connect.json`;

      // Prepare call data for Exotel
      const callData = new URLSearchParams({
        From: this.config.fromNumber,
        To: employee.phone_number,
        CallerId: this.config.fromNumber,
        Url: `https://my-exotel-app.herokuapp.com/exotel/call_flow`, // TwiML equivalent for Exotel
        TimeLimit: '300', // 5 minutes max
        TimeOut: '30',
        StatusCallback: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3001'}/api/exotel/call-status`,
        StatusCallbackEvents: 'completed,failed,busy,no-answer',
        StatusCallbackMethod: 'POST'
      });

      // Make Exotel API call
      const response = await fetch(exotelUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${Buffer.from(`${this.config.apiKey}:${this.config.apiToken}`).toString('base64')}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: callData
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Exotel API error: ${response.status} ${errorText}`);
      }

      const callResult = await response.json();
      console.log(`✅ Exotel call initiated successfully. SID: ${callResult.Call.Sid}`);

      // Log the call in database
      await this.logVoiceCall(employee.id, callResult.Call.Sid, 'initiated');

      // Update procrastination report
      await this.updateProcrastinationReport(employee.id, 'call_made');

      return {
        success: true,
        callSid: callResult.Call.Sid,
        employeeName: employee.name,
        phoneNumber: employee.phone_number
      };

    } catch (error) {
      console.error(`❌ Failed to call ${employee.name} via Exotel:`, error);
      
      // Log failed call attempt
      await this.logVoiceCall(employee.id, null, 'failed', error instanceof Error ? error.message : 'Unknown error');

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        employeeName: employee.name,
        phoneNumber: employee.phone_number
      };
    }
  }
  // Log voice call in database
  private async logVoiceCall(userId: string, callSid: string | null, status: string, error?: string) {
    const client = await this.pool.connect();
    
    try {
      // Create voice_calls table if it doesn't exist
      await client.query(`
        CREATE TABLE IF NOT EXISTS voice_calls (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id VARCHAR(255) NOT NULL,
          call_sid VARCHAR(255),
          status VARCHAR(50) NOT NULL,
          error_message TEXT,
          call_answered BOOLEAN DEFAULT false,
          call_duration INTEGER DEFAULT 0,
          provider VARCHAR(20) DEFAULT 'exotel',
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        )
      `);

      await client.query(`
        INSERT INTO voice_calls (user_id, call_sid, status, error_message, provider)
        VALUES ($1, $2, $3, $4, $5)
      `, [userId, callSid, status, error, 'exotel']);

      console.log(`📝 Logged Exotel voice call for user ${userId}: ${status}`);
    } catch (error) {
      console.error('❌ Error logging voice call:', error);
    } finally {
      client.release();
    }
  }

  // Update procrastination report
  private async updateProcrastinationReport(userId: string, action: 'call_made' | 'call_answered' | 'call_ignored') {
    const client = await this.pool.connect();
    
    try {
      // First check if procrastination_reports table exists and has the right columns
      const tableCheck = await client.query(`
        SELECT column_name 
        FROM information_schema.columns 
        WHERE table_name = 'procrastination_reports' AND table_schema = 'public'
      `);
      
      if (tableCheck.rows.length === 0) {
        // Create the table if it doesn't exist
        await client.query(`
          CREATE TABLE IF NOT EXISTS procrastination_reports (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            user_id VARCHAR(255) NOT NULL,
            report_date DATE DEFAULT CURRENT_DATE,
            voice_agent_alerts INTEGER DEFAULT 0,
            app_switches INTEGER DEFAULT 0,
            time_wasted_minutes INTEGER DEFAULT 0,
            calls_answered INTEGER DEFAULT 0,
            calls_ignored INTEGER DEFAULT 0,
            productivity_improved BOOLEAN DEFAULT false,
            distracting_apps JSON DEFAULT '[]'::json,
            productive_apps JSON DEFAULT '[]'::json,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            UNIQUE(user_id, report_date)
          )
        `);
      }

      const updateQuery = `
        INSERT INTO procrastination_reports (
          user_id, 
          report_date, 
          voice_agent_alerts,
          calls_answered,
          calls_ignored
        ) VALUES ($1, CURRENT_DATE, $2, $3, $4)
        ON CONFLICT (user_id, report_date) 
        DO UPDATE SET 
          voice_agent_alerts = procrastination_reports.voice_agent_alerts + $2,
          calls_answered = procrastination_reports.calls_answered + $3,
          calls_ignored = procrastination_reports.calls_ignored + $4,
          updated_at = NOW()
      `;

      const values = action === 'call_made' ? [1, 0, 0] :
                    action === 'call_answered' ? [0, 1, 0] :
                    [0, 0, 1]; // call_ignored

      await client.query(updateQuery, [userId, ...values]);
      console.log(`📊 Updated procrastination report for user ${userId}: ${action}`);
    } catch (error) {
      console.error('❌ Error updating procrastination report:', error);
    } finally {
      client.release();
    }
  }
  // Handle call status updates from Exotel
  async handleCallStatus(callSid: string, callStatus: string, callDuration?: number) {
    const client = await this.pool.connect();
    
    try {
      // Update call record
      await client.query(`
        UPDATE voice_calls 
        SET 
          status = $1,
          call_answered = $2,
          call_duration = $3,
          updated_at = NOW()
        WHERE call_sid = $4
      `, [
        callStatus,
        ['completed', 'in-progress', 'answered'].includes(callStatus),
        callDuration || 0,
        callSid
      ]);

      // Get user ID for this call
      const userResult = await client.query(`
        SELECT user_id FROM voice_calls WHERE call_sid = $1
      `, [callSid]);

      if (userResult.rows.length > 0) {
        const userId = userResult.rows[0].user_id;
        
        // Update procrastination report based on call outcome
        if (callStatus === 'completed' && callDuration && callDuration > 5) {
          await this.updateProcrastinationReport(userId, 'call_answered');
        } else if (['no-answer', 'busy', 'failed'].includes(callStatus)) {
          await this.updateProcrastinationReport(userId, 'call_ignored');
        }
      }

      console.log(`📞 Exotel call ${callSid} status updated: ${callStatus}`);
    } catch (error) {
      console.error('❌ Error handling call status:', error);
    } finally {
      client.release();
    }
  }

  // Simulate employee procrastination (for testing)
  async simulateProcrastination(userId: string, wastedMinutes: number = 20) {
    const client = await this.pool.connect();
    
    try {
      // Update user as inactive (set updated_at to timestamp format that matches the database)
      await client.query(`
        UPDATE users 
        SET updated_at = (EXTRACT(EPOCH FROM (NOW() - INTERVAL '${wastedMinutes} minutes')) * 1000)::bigint::text
        WHERE id = $1
      `, [userId]);

      // Add time waste to procrastination report
      await client.query(`
        INSERT INTO procrastination_reports (
          user_id, 
          report_date, 
          time_wasted_minutes,
          app_switches
        ) VALUES ($1, CURRENT_DATE, $2, 10)
        ON CONFLICT (user_id, report_date) 
        DO UPDATE SET 
          time_wasted_minutes = procrastination_reports.time_wasted_minutes + $2,
          app_switches = procrastination_reports.app_switches + 5,
          updated_at = NOW()
      `, [userId, wastedMinutes]);

      console.log(`🎭 Simulated ${wastedMinutes} minutes of procrastination for user ${userId}`);
    } catch (error) {
      console.error('❌ Error simulating procrastination:', error);
    } finally {
      client.release();
    }
  }
  // Get call statistics
  async getCallStatistics(companyName?: string) {
    const client = await this.pool.connect();
    
    try {
      const query = `
        SELECT 
          COUNT(*) as total_calls,
          COUNT(*) FILTER (WHERE call_answered = true) as answered_calls,
          COUNT(*) FILTER (WHERE call_answered = false) as missed_calls,
          COUNT(*) FILTER (WHERE DATE(created_at) = CURRENT_DATE) as calls_today,
          AVG(call_duration) FILTER (WHERE call_answered = true) as avg_call_duration
        FROM voice_calls vc
        JOIN users u ON vc.user_id = u.id
        WHERE vc.provider = 'exotel'
        ${companyName ? 'AND u.firm_name ILIKE $1' : ''}
      `;

      const params = companyName ? [`%${companyName}%`] : [];
      const result = await client.query(query, params);
      
      return result.rows[0];
    } catch (error) {
      console.error('❌ Error getting call statistics:', error);
      return null;
    } finally {
      client.release();
    }
  }

  async close() {
    this.stopMonitoring();
    await this.pool.end();
  }
}

// Singleton instance
let exotelServiceInstance: ExotelVoiceService | null = null;

export function initializeExotelService(config: ExotelConfig): ExotelVoiceService {
  if (exotelServiceInstance) {
    exotelServiceInstance.stopMonitoring();
  }
  
  exotelServiceInstance = new ExotelVoiceService(config);
  return exotelServiceInstance;
}

export function getExotelService(): ExotelVoiceService | null {
  return exotelServiceInstance;
}