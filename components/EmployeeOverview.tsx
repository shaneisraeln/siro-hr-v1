'use client';

import { Employee } from '@/types';
import { Clock, Target, User, RefreshCw } from 'lucide-react';

interface EmployeeOverviewProps {
  employees: Employee[];
  onEmployeeSelect: (employee: Employee) => void;
  onRefresh: () => void;
  isLoading: boolean;
}

export default function EmployeeOverview({ employees, onEmployeeSelect, onRefresh, isLoading }: EmployeeOverviewProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'working': return 'status-working';
      case 'distracted': return 'status-distracted';
      default: return 'status-offline';
    }
  };

  const getProductivityColor = (score: number) => {
    if (score >= 80) return 'text-success-600';
    if (score >= 60) return 'text-warning-600';
    return 'text-danger-600';
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Employee Overview</h2>
        <div className="flex items-center space-x-4">
          <button
            onClick={onRefresh}
            disabled={isLoading}
            className="flex items-center px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            {isLoading ? 'Refreshing...' : 'Refresh'}
          </button>
          <div className="flex space-x-4 text-sm">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-success-500 rounded-full mr-2"></div>
              Working ({employees.filter(e => e.status === 'working').length})
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-warning-500 rounded-full mr-2"></div>
              Distracted ({employees.filter(e => e.status === 'distracted').length})
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-gray-400 rounded-full mr-2"></div>
              Offline ({employees.filter(e => e.status === 'offline').length})
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          // Loading skeleton
          Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="card animate-pulse">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-gray-200 rounded-full mr-3"></div>
                  <div>
                    <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-16"></div>
                  </div>
                </div>
                <div className="h-6 bg-gray-200 rounded-full w-16"></div>
              </div>
              <div className="space-y-3">
                <div className="h-4 bg-gray-200 rounded w-full"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
          ))
        ) : employees.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <User className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No employees found</p>
          </div>
        ) : (
          employees.map((employee) => (
          <div 
            key={employee.id} 
            className="card hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => onEmployeeSelect(employee)}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center mr-3">
                  <User className="w-5 h-5 text-primary-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{employee.name}</h3>
                  <p className="text-sm text-gray-500">{employee.department}</p>
                </div>
              </div>
              <span className={getStatusColor(employee.status)}>
                {employee.status}
              </span>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center text-sm text-gray-600">
                  <Clock className="w-4 h-4 mr-2" />
                  Hours Today
                </div>
                <span className="font-semibold">{employee.hoursToday}h</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center text-sm text-gray-600">
                  <Target className="w-4 h-4 mr-2" />
                  Productivity
                </div>
                <span className={`font-semibold ${getProductivityColor(employee.productivityScore)}`}>
                  {employee.productivityScore}%
                </span>
              </div>

              <div>
                <p className="text-sm text-gray-600 mb-1">Current Task</p>
                <p className="text-sm font-medium text-gray-900 truncate">
                  {employee.currentTask}
                </p>
              </div>
            </div>
          </div>
        ))
        )}
      </div>
    </div>
  );
}