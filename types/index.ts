export interface Employee {
  id: string;
  name: string;
  email: string;
  department: string;
  hoursToday: number;
  currentTask: string;
  productivityScore: number;
  status: 'working' | 'distracted' | 'offline';
  currentApp: string;
  currentProject: string;
  phoneNumber?: string;
}

export interface TimeEntry {
  id: string;
  employeeId: string;
  startTime: Date;
  endTime?: Date;
  application: string;
  project: string;
  isProductive: boolean;
}

export interface Project {
  id: string;
  name: string;
  totalHours: number;
  completionRate: number;
  teamMembers: string[];
}

export interface ActivityData {
  date: string;
  hours: number;
  productive: number;
  distracted: number;
}

export interface AppUsage {
  name: string;
  hours: number;
  category: 'productive' | 'distracted';
}