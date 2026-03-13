'use client';

import { Employee } from '@/types';
import { ArrowLeft, Clock, Monitor, Coffee, AlertTriangle } from 'lucide-react';

interface EmployeeTimelineProps {
  employee: Employee;
  onBack: () => void;
}

// Mock timeline data
const mockTimelineData = [
  {
    id: '1',
    time: '09:00',
    type: 'work',
    application: 'VS Code',
    project: 'API Development',
    duration: '2h 15m',
    productive: true
  },
  {
    id: '2',
    time: '11:15',
    type: 'break',
    application: 'Coffee Break',
    project: '',
    duration: '15m',
    productive: false
  },
  {
    id: '3',
    time: '11:30',
    type: 'work',
    application: 'GitHub',
    project: 'API Development',
    duration: '1h 30m',
    productive: true
  },
  {
    id: '4',
    time: '13:00',
    type: 'break',
    application: 'Lunch',
    project: '',
    duration: '45m',
    productive: false
  },
  {
    id: '5',
    time: '13:45',
    type: 'distraction',
    application: 'Instagram',
    project: '',
    duration: '20m',
    productive: false
  },
  {
    id: '6',
    time: '14:05',
    type: 'work',
    application: 'Figma',
    project: 'Website Redesign',
    duration: '3h 25m',
    productive: true
  }
];

export default function EmployeeTimeline({ employee, onBack }: EmployeeTimelineProps) {
  const getIcon = (type: string) => {
    switch (type) {
      case 'work':
        return <Monitor className="w-4 h-4" />;
      case 'break':
        return <Coffee className="w-4 h-4" />;
      case 'distraction':
        return <AlertTriangle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const getTypeColor = (type: string, productive: boolean) => {
    if (type === 'work' && productive) return 'bg-success-100 text-success-600 border-success-200';
    if (type === 'break') return 'bg-blue-100 text-blue-600 border-blue-200';
    return 'bg-warning-100 text-warning-600 border-warning-200';
  };

  const totalWorkTime = mockTimelineData
    .filter(item => item.productive)
    .reduce((sum, item) => {
      const [hours, minutes] = item.duration.replace('h', '').replace('m', '').split(' ');
      return sum + parseInt(hours || '0') + parseInt(minutes || '0') / 60;
    }, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <button 
          onClick={onBack}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{employee.name} - Activity Timeline</h2>
          <p className="text-gray-500">{new Date().toLocaleDateString()}</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card">
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{totalWorkTime.toFixed(1)}h</p>
            <p className="text-sm text-gray-600">Total Work Time</p>
          </div>
        </div>
        <div className="card">
          <div className="text-center">
            <p className="text-2xl font-bold text-success-600">{employee.productivityScore}%</p>
            <p className="text-sm text-gray-600">Productivity Score</p>
          </div>
        </div>
        <div className="card">
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">3</p>
            <p className="text-sm text-gray-600">Break Periods</p>
          </div>
        </div>
        <div className="card">
          <div className="text-center">
            <p className="text-2xl font-bold text-warning-600">1</p>
            <p className="text-sm text-gray-600">Alerts Triggered</p>
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Today's Activity Timeline</h3>
        <div className="space-y-4">
          {mockTimelineData.map((item, index) => (
            <div key={item.id} className="flex items-start space-x-4">
              <div className="flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center ${getTypeColor(item.type, item.productive)}`}>
                  {getIcon(item.type)}
                </div>
                {index < mockTimelineData.length - 1 && (
                  <div className="w-0.5 h-8 bg-gray-200 mt-2"></div>
                )}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {item.application}
                      {item.project && (
                        <span className="text-gray-500"> - {item.project}</span>
                      )}
                    </p>
                    <p className="text-xs text-gray-500">{item.time}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">{item.duration}</p>
                    <p className={`text-xs ${item.productive ? 'text-success-600' : 'text-gray-500'}`}>
                      {item.productive ? 'Productive' : item.type === 'break' ? 'Break' : 'Distracted'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Application Usage Breakdown */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Application Usage History</h3>
        <div className="space-y-3">
          {['VS Code', 'GitHub', 'Figma', 'Instagram'].map((app) => (
            <div key={app} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center">
                <Monitor className="w-5 h-5 text-gray-400 mr-3" />
                <span className="font-medium text-gray-900">{app}</span>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">
                  {app === 'VS Code' ? '2h 15m' : 
                   app === 'GitHub' ? '1h 30m' : 
                   app === 'Figma' ? '3h 25m' : '20m'}
                </p>
                <p className={`text-xs ${app === 'Instagram' ? 'text-warning-600' : 'text-success-600'}`}>
                  {app === 'Instagram' ? 'Distracted' : 'Productive'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}