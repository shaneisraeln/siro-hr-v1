export interface HRUser {
  id: string;
  name: string;
  email: string;
  firmName: string;
  role: 'hr' | 'admin';
}

export interface LoginCredentials {
  email: string;
  password: string;
}

// Mock authentication - replace with real API
export async function loginHR(credentials: LoginCredentials): Promise<HRUser | null> {
  try {
    // For demo purposes, accept any email/password combination
    // In production, this should call your authentication API
    if (credentials.email && credentials.password) {
      const mockUser: HRUser = {
        id: '1',
        name: 'HR Manager',
        email: credentials.email,
        firmName: 'Your Company Name', // This should come from your auth system
        role: 'hr'
      };
      
      // Store in localStorage for persistence
      localStorage.setItem('hrUser', JSON.stringify(mockUser));
      return mockUser;
    }
    return null;
  } catch (error) {
    console.error('Login error:', error);
    return null;
  }
}

export function logout(): void {
  localStorage.removeItem('hrUser');
}

export function getCurrentUser(): HRUser | null {
  try {
    const stored = localStorage.getItem('hrUser');
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

export function isAuthenticated(): boolean {
  return getCurrentUser() !== null;
}