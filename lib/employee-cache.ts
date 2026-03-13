// Simple in-memory cache for employee data
interface CachedEmployee {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
  totalTimeToday: number;
  completedTasks: number;
  taskCount: number;
  currentProject: string;
  lastActivity: number;
  phoneNumber: string;
  department: string;
  position: string;
  status: string;
}

let employeeCache: CachedEmployee[] = [];
let cacheTimestamp = 0;
const CACHE_DURATION = 30000; // 30 seconds

export function getCachedEmployees(): CachedEmployee[] {
  const now = Date.now();
  if (now - cacheTimestamp < CACHE_DURATION && employeeCache.length > 0) {
    console.log('📦 Returning cached employee data');
    return employeeCache;
  }
  return [];
}

export function setCachedEmployees(employees: CachedEmployee[]): void {
  employeeCache = employees;
  cacheTimestamp = Date.now();
  console.log(`📦 Cached ${employees.length} employees`);
}

export function getDefaultEmployee(): CachedEmployee {
  return {
    id: 'default-user',
    name: 'Jam',
    email: 'jam@gmail.com',
    isActive: true,
    totalTimeToday: 0,
    completedTasks: 0,
    taskCount: 100,
    currentProject: 'HR Dashboard Integration',
    lastActivity: Date.now(),
    phoneNumber: '',
    department: 'Development',
    position: 'freelancer',
    status: 'active'
  };
}