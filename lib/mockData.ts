import { Employee, Project, ActivityData, AppUsage, TimeEntry } from '@/types';

export const mockEmployees: Employee[] = [
  {
    id: '1',
    name: 'John Smith',
    email: 'john@company.com',
    department: 'Design',
    hoursToday: 7.5,
    currentTask: 'Website Design',
    productivityScore: 85,
    status: 'working',
    currentApp: 'Figma',
    currentProject: 'Website Redesign'
  },
  {
    id: '2',
    name: 'Sarah Johnson',
    email: 'sarah@company.com',
    department: 'Engineering',
    hoursToday: 8.2,
    currentTask: 'Backend Development',
    productivityScore: 92,
    status: 'working',
    currentApp: 'VS Code',
    currentProject: 'API Development'
  },
  {
    id: '3',
    name: 'Alex Chen',
    email: 'alex@company.com',
    department: 'Marketing',
    hoursToday: 6.1,
    currentTask: 'Social Media Campaign',
    productivityScore: 68,
    status: 'distracted',
    currentApp: 'Instagram',
    currentProject: 'Q4 Marketing'
  },
  {
    id: '4',
    name: 'Emily Davis',
    email: 'emily@company.com',
    department: 'Engineering',
    hoursToday: 7.8,
    currentTask: 'Code Review',
    productivityScore: 88,
    status: 'working',
    currentApp: 'GitHub',
    currentProject: 'Mobile App'
  },
  {
    id: '5',
    name: 'Michael Brown',
    email: 'michael@company.com',
    department: 'Design',
    hoursToday: 0,
    currentTask: 'N/A',
    productivityScore: 0,
    status: 'offline',
    currentApp: 'N/A',
    currentProject: 'N/A'
  }
];

export const mockProjects: Project[] = [
  {
    id: '1',
    name: 'Website Redesign',
    totalHours: 156,
    completionRate: 75,
    teamMembers: ['1', '4']
  },
  {
    id: '2',
    name: 'API Development',
    totalHours: 203,
    completionRate: 60,
    teamMembers: ['2', '4']
  },
  {
    id: '3',
    name: 'Mobile App',
    totalHours: 89,
    completionRate: 40,
    teamMembers: ['2', '4']
  },
  {
    id: '4',
    name: 'Q4 Marketing',
    totalHours: 67,
    completionRate: 85,
    teamMembers: ['3']
  }
];

export const mockWeeklyData: ActivityData[] = [
  { date: 'Mon', hours: 8.2, productive: 7.1, distracted: 1.1 },
  { date: 'Tue', hours: 7.8, productive: 6.9, distracted: 0.9 },
  { date: 'Wed', hours: 8.5, productive: 7.8, distracted: 0.7 },
  { date: 'Thu', hours: 7.9, productive: 7.2, distracted: 0.7 },
  { date: 'Fri', hours: 7.2, productive: 6.5, distracted: 0.7 },
  { date: 'Sat', hours: 2.1, productive: 1.8, distracted: 0.3 },
  { date: 'Sun', hours: 0.5, productive: 0.4, distracted: 0.1 }
];

export const mockAppUsage: AppUsage[] = [
  { name: 'VS Code', hours: 25.4, category: 'productive' },
  { name: 'Figma', hours: 18.2, category: 'productive' },
  { name: 'GitHub', hours: 12.8, category: 'productive' },
  { name: 'Slack', hours: 8.5, category: 'productive' },
  { name: 'Chrome', hours: 15.2, category: 'productive' },
  { name: 'Instagram', hours: 4.2, category: 'distracted' },
  { name: 'YouTube', hours: 3.1, category: 'distracted' },
  { name: 'Twitter', hours: 2.8, category: 'distracted' }
];