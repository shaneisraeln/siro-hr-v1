'use client';

import { 
  Users, 
  Activity, 
  BarChart3, 
  Clock, 
  FolderOpen,
  Settings,
  AlertTriangle
} from 'lucide-react';
import { useState } from 'react';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const navigation = [
  { id: 'overview', name: 'Employee Overview', icon: Users },
  { id: 'activity', name: 'Live Activity', icon: Activity },
  { id: 'analytics', name: 'Analytics', icon: BarChart3 },
  { id: 'timeline', name: 'Timeline', icon: Clock },
  { id: 'procrastination', name: 'Procrastination', icon: AlertTriangle },
  { id: 'projects', name: 'Projects', icon: FolderOpen },
];

export default function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  return (
    <div className="w-64 bg-white shadow-sm border-r border-gray-200 h-screen">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-gray-900">HR Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Employee Monitoring</p>
      </div>
      
      <nav className="px-4 space-y-2">
        {navigation.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                activeTab === item.id
                  ? 'bg-primary-50 text-primary-700 border-r-2 border-primary-600'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <Icon className="mr-3 h-5 w-5" />
              {item.name}
            </button>
          );
        })}
      </nav>
      
      <div className="absolute bottom-4 left-4 right-4">
        <button className="w-full flex items-center px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
          <Settings className="mr-3 h-5 w-5" />
          Settings
        </button>
      </div>
    </div>
  );
}