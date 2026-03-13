'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import EmployeeOverview from '@/components/EmployeeOverview';
import LiveActivity from '@/components/LiveActivity';
import RealTimeAnalytics from '@/components/RealTimeAnalytics';
import EmployeeTimeline from '@/components/EmployeeTimeline';
import ProjectReports from '@/components/ProjectReports';
import LoginForm from '@/components/LoginForm';
import VoiceAgentPanel from '@/components/VoiceAgentPanel';
import ExotelVoiceAgent from '@/components/ExotelVoiceAgent';
import EmployeePhoneManager from '@/components/EmployeePhoneManager';
import { getTeamMembers, getTimeReport, convertApiEmployeeToDashboard } from '@/lib/api';
import { isAuthenticated, getCurrentUser, logout } from '@/lib/auth';
import { Employee } from '@/types';
import { LogOut, Bell } from 'lucide-react';
import ApiDebugPanel from '@/components/ApiDebugPanel';
import FirmNameChecker from '@/components/FirmNameChecker';
import EmployeeManager from '@/components/EmployeeManager';
import MobileIntegration from '@/components/MobileIntegration';
import DatabaseStatus from '@/components/DatabaseStatus';
import QuickSetup from '@/components/QuickSetup';
import ProcrastinationDashboard from '@/components/ProcrastinationDashboard';
import ManualCallTester from '@/components/ManualCallTester';

export default function Dashboard() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  useEffect(() => {
    setIsLoggedIn(isAuthenticated());
    if (isAuthenticated()) {
      loadEmployees();
      // Set up auto-refresh every 30 seconds
      const interval = setInterval(loadEmployees, 30000);
      return () => clearInterval(interval);
    }
  }, []);

  const loadEmployees = async () => {
    const user = getCurrentUser();
    if (!user) {
      console.warn('⚠️ No user found, cannot load employees');
      return;
    }

    console.log(`🔄 Loading employees for user: ${user.name} (${user.firmName})`);
    setIsLoading(true);
    
    try {
      const apiEmployees = await getTeamMembers(user.firmName);
      console.log(`📊 Received ${apiEmployees.length} employees from API`);
      
      if (apiEmployees.length === 0) {
        console.warn(`⚠️ No employees found for firm: "${user.firmName}"`);
        console.log('💡 This could mean:');
        console.log('  1. The firm name in your auth system doesn\'t match the API');
        console.log('  2. The new user hasn\'t been properly associated with the firm');
        console.log('  3. The API endpoint is not returning the expected data');
        console.log('  4. There might be a case sensitivity issue with the firm name');
        
        // Set a default employee to prevent empty state
        const defaultEmployee = {
          id: 'default-user',
          name: 'Jam',
          email: 'jam@gmail.com',
          department: 'Development',
          hoursToday: 0,
          currentTask: 'HR Dashboard Integration',
          productivityScore: 85,
          status: 'working' as const,
          currentApp: 'HR Dashboard',
          currentProject: 'Mobile Integration',
          phoneNumber: ''
        };
        setEmployees([defaultEmployee]);
        setLastUpdate(new Date());
        return;
      }
      
      const dashboardEmployees = apiEmployees.map(convertApiEmployeeToDashboard);
      console.log('🔄 Converted to dashboard format:', dashboardEmployees);
      
      // Merge with stored phone numbers
      const storedEmployees = JSON.parse(localStorage.getItem('employeePhoneNumbers') || '{}');
      const employeesWithPhones = dashboardEmployees.map(emp => ({
        ...emp,
        phoneNumber: storedEmployees[emp.id] || emp.phoneNumber || ''
      }));
      
      console.log(`✅ Final employee list with ${employeesWithPhones.length} employees:`, employeesWithPhones);
      setEmployees(employeesWithPhones);
      
      // Store current employees for voice agent access
      localStorage.setItem('currentEmployees', JSON.stringify(employeesWithPhones));
      setLastUpdate(new Date());
    } catch (error) {
      console.error('❌ Failed to load employees:', error);
      
      // Set a default employee on error to prevent empty state
      const defaultEmployee = {
        id: 'default-user',
        name: 'Jam',
        email: 'jam@gmail.com',
        department: 'Development',
        hoursToday: 0,
        currentTask: 'HR Dashboard Integration',
        productivityScore: 85,
        status: 'working' as const,
        currentApp: 'HR Dashboard',
        currentProject: 'Mobile Integration',
        phoneNumber: ''
      };
      setEmployees([defaultEmployee]);
      setLastUpdate(new Date());
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdatePhone = (employeeId: string, phoneNumber: string) => {
    // Update local state
    setEmployees(prev => prev.map(emp => 
      emp.id === employeeId ? { ...emp, phoneNumber } : emp
    ));
    
    // Store phone numbers persistently
    const storedNumbers = JSON.parse(localStorage.getItem('employeePhoneNumbers') || '{}');
    storedNumbers[employeeId] = phoneNumber;
    localStorage.setItem('employeePhoneNumbers', JSON.stringify(storedNumbers));
    
    // Update current employees for voice agent
    const updatedEmployees = employees.map(emp => 
      emp.id === employeeId ? { ...emp, phoneNumber } : emp
    );
    localStorage.setItem('currentEmployees', JSON.stringify(updatedEmployees));
  };

  const handleUpdateFirmName = (newFirmName: string) => {
    const user = getCurrentUser();
    if (user) {
      const updatedUser = { ...user, firmName: newFirmName };
      localStorage.setItem('hrUser', JSON.stringify(updatedUser));
      // Reload employees with new firm name
      loadEmployees();
    }
  };

  const handleLogin = (success: boolean) => {
    setIsLoggedIn(success);
    if (success) {
      loadEmployees();
    }
  };

  const handleLogout = () => {
    logout();
    setIsLoggedIn(false);
    setEmployees([]);
    setSelectedEmployee(null);
    setActiveTab('overview');
  };

  const handleEmployeeSelect = (employee: Employee) => {
    setSelectedEmployee(employee);
    setActiveTab('timeline');
  };

  const handleBackToOverview = () => {
    setSelectedEmployee(null);
    setActiveTab('overview');
  };

  if (!isLoggedIn) {
    return <LoginForm onLogin={handleLogin} />;
  }

  const user = getCurrentUser();

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-6">
            <EmployeeOverview 
              employees={employees} 
              onEmployeeSelect={handleEmployeeSelect}
              onRefresh={loadEmployees}
              isLoading={isLoading}
            />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ExotelVoiceAgent 
                employees={employees} 
                firmName={user?.firmName || ''}
              />
              <MobileIntegration 
                employees={employees}
              />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <EmployeePhoneManager 
                employees={employees} 
                onUpdatePhone={handleUpdatePhone}
              />
              <ManualCallTester 
                employees={employees}
              />
            </div>
            {employees.length === 0 && !isLoading && (
              <div className="space-y-6">
                <QuickSetup />
                <DatabaseStatus />
                <FirmNameChecker 
                  currentFirmName={user?.firmName || ''} 
                  onFirmNameUpdate={handleUpdateFirmName}
                />
                <EmployeeManager 
                  firmName={user?.firmName || ''} 
                  onEmployeeAdded={loadEmployees}
                />
              </div>
            )}
          </div>
        );
      case 'activity':
        return <LiveActivity employees={employees} />;
      case 'analytics':
        return <RealTimeAnalytics employees={employees} />;
      case 'timeline':
        return selectedEmployee ? (
          <EmployeeTimeline 
            employee={selectedEmployee} 
            onBack={handleBackToOverview}
          />
        ) : (
          <EmployeeOverview 
            employees={employees} 
            onEmployeeSelect={handleEmployeeSelect}
            onRefresh={loadEmployees}
            isLoading={isLoading}
          />
        );
      case 'procrastination':
        return <ProcrastinationDashboard firmName={user?.firmName || ''} />;
      case 'projects':
        return (
          <ProjectReports 
            projects={[]} // Will be populated with real API data
            employees={employees}
          />
        );
      default:
        return (
          <EmployeeOverview 
            employees={employees} 
            onEmployeeSelect={handleEmployeeSelect}
            onRefresh={loadEmployees}
            isLoading={isLoading}
          />
        );
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="flex-1 overflow-auto">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold text-gray-900">
                Welcome back, {user?.name}
              </h1>
              <p className="text-sm text-gray-500">
                {user?.firmName} • {employees.length} employees
                {lastUpdate && (
                  <span className="ml-2">
                    • Last updated: {lastUpdate.toLocaleTimeString()}
                  </span>
                )}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg">
                <Bell className="w-5 h-5" />
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </button>
            </div>
          </div>
        </div>

        <div className="p-8">
          {renderContent()}
        </div>
      </main>
      
      {/* Debug Panel - only show in development */}
      <ApiDebugPanel />
      
      {/* Initialize Exotel Service on mount */}
      {isLoggedIn && (
        <div style={{ display: 'none' }}>
          <script
            dangerouslySetInnerHTML={{
              __html: `
                // Auto-initialize Exotel when page loads
                setTimeout(() => {
                  fetch('/api/exotel/init', { method: 'POST' })
                    .then(response => response.json())
                    .then(data => {
                      if (data.success) {
                        console.log('✅ Exotel auto-initialized on page load');
                      } else {
                        console.error('❌ Exotel initialization failed:', data.error);
                      }
                    })
                    .catch(error => console.error('❌ Exotel initialization error:', error));
                }, 1000);
              `
            }}
          />
        </div>
      )}
    </div>
  );
}