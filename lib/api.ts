const API_BASE_URL = process.env.NODE_ENV === 'production' ? '/api' : 'http://localhost:3002/api';

// Use NeonHRService instead of WorkTrack API
const USE_NEON_HR_SERVICE = true;
const USE_DATABASE = true;

export interface ApiEmployee {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
  totalTimeToday: number;
  completedTasks: number;
  taskCount: number;
  currentProject?: string;
  lastActivity?: number;
  phoneNumber?: string;
}

export interface ApiTimeEntry {
  id: string;
  employeeId: string;
  startTime: number;
  endTime?: number;
  duration: number;
  projectName: string;
  taskDescription: string;
  isActive: boolean;
}

export interface ApiProject {
  id: string;
  name: string;
  totalTime: number;
  employeeCount: number;
}

export interface ApiTimeReport {
  summary: {
    totalDuration: number;
    activeTime: number;
    idleTime: number;
    taskCount: number;
    completedTasks: number;
  };
  timeEntries: ApiTimeEntry[];
  projects: ApiProject[];
}

// Get all team members for a firm
export async function getTeamMembers(firmName: string): Promise<ApiEmployee[]> {
  try {
    console.log(`🔍 Fetching team members for firm: "${firmName}"`);
    
    let url: string;
    if (USE_NEON_HR_SERVICE) {
      url = `${API_BASE_URL}/hr/employees/${encodeURIComponent(firmName)}`;
    } else {
      url = `${API_BASE_URL}/employees?firmName=${encodeURIComponent(firmName)}`;
    }
    
    console.log(`📡 API URL: ${url}`);
    
    const response = await fetch(url);
    console.log(`📊 Response status: ${response.status} ${response.statusText}`);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ API Error Response: ${errorText}`);
      throw new Error(`Failed to fetch team members: ${response.status} ${response.statusText}`);
    }
    
    const data = await response.json();
    console.log(`✅ Successfully fetched ${data.length} employees:`, data);
    return data;
  } catch (error) {
    console.error('❌ Error fetching team members:', error);
    return [];
  }
}

// Get employee details
export async function getEmployeeDetails(employeeId: string) {
  try {
    console.log(`🔍 Fetching details for employee: ${employeeId}`);
    
    let url: string;
    if (USE_DATABASE) {
      url = `${API_BASE_URL}/employees/${employeeId}`;
    } else {
      url = `${API_BASE_URL}/worktrack/dashboard/${employeeId}`;
    }
    
    console.log(`📡 API URL: ${url}`);
    
    const response = await fetch(url);
    console.log(`📊 Response status: ${response.status} ${response.statusText}`);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ API Error Response: ${errorText}`);
      throw new Error(`Failed to fetch employee details: ${response.status} ${response.statusText}`);
    }
    
    const data = await response.json();
    console.log(`✅ Employee details:`, data);
    return data;
  } catch (error) {
    console.error('❌ Error fetching employee details:', error);
    return null;
  }
}

// Get time report for an employee
export async function getTimeReport(
  employeeId: string, 
  startDate: Date, 
  endDate: Date
): Promise<ApiTimeReport | null> {
  try {
    let url: string;
    if (USE_DATABASE) {
      const params = new URLSearchParams({
        employeeId: employeeId,
        startDate: startDate.getTime().toString(),
        endDate: endDate.getTime().toString()
      });
      url = `${API_BASE_URL}/time-entries?${params}`;
    } else {
      const params = new URLSearchParams({
        startDate: startDate.getTime().toString(),
        endDate: endDate.getTime().toString()
      });
      url = `${API_BASE_URL}/worktrack/reports/${employeeId}?${params}`;
    }
    
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch time report');
    
    const data = await response.json();
    
    if (USE_DATABASE) {
      // Convert database format to expected API format
      const totalDuration = data.reduce((sum: number, entry: any) => sum + entry.duration, 0);
      const activeTime = data.filter((entry: any) => entry.isActive).reduce((sum: number, entry: any) => sum + entry.duration, 0);
      
      return {
        summary: {
          totalDuration,
          activeTime,
          idleTime: totalDuration - activeTime,
          taskCount: data.length,
          completedTasks: data.filter((entry: any) => entry.endTime).length
        },
        timeEntries: data,
        projects: []
      };
    }
    
    return data;
  } catch (error) {
    console.error('Error fetching time report:', error);
    return null;
  }
}

// Helper functions
export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return `${hours}h ${minutes}m`;
}

export function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: '2-digit', 
    minute: '2-digit'
  });
}

// Convert API data to dashboard format
export function convertApiEmployeeToDashboard(apiEmp: ApiEmployee) {
  return {
    id: apiEmp.id,
    name: apiEmp.name,
    email: apiEmp.email,
    department: 'Unknown', // API doesn't provide department
    hoursToday: Math.round(apiEmp.totalTimeToday / 3600 * 10) / 10,
    currentTask: apiEmp.taskCount > 0 ? `${apiEmp.completedTasks}/${apiEmp.taskCount} tasks` : 'No tasks',
    productivityScore: apiEmp.taskCount > 0 ? Math.round((apiEmp.completedTasks / apiEmp.taskCount) * 100) : 0,
    status: apiEmp.isActive ? 'working' : 'offline' as 'working' | 'distracted' | 'offline',
    currentApp: apiEmp.isActive ? 'WorkTrack App' : 'N/A',
    currentProject: apiEmp.currentProject || 'No project assigned',
    phoneNumber: apiEmp.phoneNumber || '' // Add phone number to dashboard format
  };
}

// Add or update employee in database
export async function addEmployee(employee: {
  name: string;
  email: string;
  firmName: string;
  phoneNumber?: string;
  isActive?: boolean;
  totalTimeToday?: number;
  completedTasks?: number;
  taskCount?: number;
  currentProject?: string;
}): Promise<ApiEmployee | null> {
  try {
    const response = await fetch(`${API_BASE_URL}/employees`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(employee),
    });
    
    if (!response.ok) throw new Error('Failed to add employee');
    return await response.json();
  } catch (error) {
    console.error('Error adding employee:', error);
    return null;
  }
}

// Update employee activity status
export async function updateEmployeeActivity(
  employeeId: string,
  isActive: boolean,
  totalTimeToday?: number
): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/employees/${employeeId}/activity`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ isActive, totalTimeToday }),
    });
    
    return response.ok;
  } catch (error) {
    console.error('Error updating employee activity:', error);
    return false;
  }
}
// Get procrastination reports for a company
export async function getProcrastinationReports(firmName: string) {
  try {
    const url = `${API_BASE_URL}/hr/procrastination/${encodeURIComponent(firmName)}`;
    const response = await fetch(url);
    
    if (!response.ok) throw new Error('Failed to fetch procrastination reports');
    return await response.json();
  } catch (error) {
    console.error('Error fetching procrastination reports:', error);
    return [];
  }
}

// Get company analytics
export async function getCompanyAnalytics(firmName: string) {
  try {
    const url = `${API_BASE_URL}/hr/analytics/${encodeURIComponent(firmName)}`;
    const response = await fetch(url);
    
    if (!response.ok) throw new Error('Failed to fetch company analytics');
    return await response.json();
  } catch (error) {
    console.error('Error fetching company analytics:', error);
    return null;
  }
}