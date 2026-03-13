'use client';

import { useState, useEffect } from 'react';
import { getTimeReport, formatDuration } from '@/lib/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface RealTimeAnalyticsProps {
  employees: any[];
}

const COLORS = {
  productive: '#22c55e',
  idle: '#f59e0b',
  primary: '#3b82f6'
};

export default function RealTimeAnalytics({ employees }: RealTimeAnalyticsProps) {
  const [weeklyData, setWeeklyData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadAnalyticsData();
  }, [employees]);

  const loadAnalyticsData = async () => {
    if (employees.length === 0) return;

    setIsLoading(true);
    try {
      // Get data for the past 7 days
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 7);

      const weeklyPromises = employees.map(emp => 
        getTimeReport(emp.id, startDate, endDate)
      );

      const reports = await Promise.all(weeklyPromises);
      
      // Process the data for charts
      const processedData = processWeeklyData(reports.filter(Boolean));
      setWeeklyData(processedData);
    } catch (error) {
      console.error('Failed to load analytics data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const processWeeklyData = (reports: any[]) => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    
    return days.map(day => {
      const dayData = reports.reduce((acc, report) => {
        if (report?.summary) {
          acc.totalHours += report.summary.totalDuration / 3600;
          acc.activeHours += report.summary.activeTime / 3600;
          acc.idleHours += report.summary.idleTime / 3600;
        }
        return acc;
      }, { totalHours: 0, activeHours: 0, idleHours: 0 });

      return {
        date: day,
        hours: Math.round(dayData.totalHours * 10) / 10,
        productive: Math.round(dayData.activeHours * 10) / 10,
        idle: Math.round(dayData.idleHours * 10) / 10
      };
    });
  };

  const totalHours = weeklyData.reduce((sum, day) => sum + day.hours, 0);
  const totalProductive = weeklyData.reduce((sum, day) => sum + day.productive, 0);
  const totalIdle = weeklyData.reduce((sum, day) => sum + day.idle, 0);
  const productivityRate = totalHours > 0 ? Math.round((totalProductive / totalHours) * 100) : 0;

  const pieData = [
    { name: 'Productive', value: totalProductive, color: COLORS.productive },
    { name: 'Idle', value: totalIdle, color: COLORS.idle }
  ];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900">Real-Time Analytics</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="card animate-pulse">
              <div className="h-16 bg-gray-200 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Real-Time Analytics</h2>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Hours</p>
              <p className="text-2xl font-bold text-gray-900">{totalHours.toFixed(1)}h</p>
            </div>
            <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
              <span className="text-primary-600 font-bold">H</span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Hours</p>
              <p className="text-2xl font-bold text-success-600">{totalProductive.toFixed(1)}h</p>
            </div>
            <div className="w-12 h-12 bg-success-100 rounded-lg flex items-center justify-center">
              <span className="text-success-600 font-bold">A</span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Idle Hours</p>
              <p className="text-2xl font-bold text-warning-600">{totalIdle.toFixed(1)}h</p>
            </div>
            <div className="w-12 h-12 bg-warning-100 rounded-lg flex items-center justify-center">
              <span className="text-warning-600 font-bold">I</span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Productivity Rate</p>
              <p className="text-2xl font-bold text-primary-600">{productivityRate}%</p>
            </div>
            <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
              <span className="text-primary-600 font-bold">%</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Hours Chart */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Weekly Activity</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="productive" stackId="a" fill={COLORS.productive} name="Active" />
              <Bar dataKey="idle" stackId="a" fill={COLORS.idle} name="Idle" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Productivity Distribution */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Activity Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => [`${value.toFixed(1)}h`, '']} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center space-x-6 mt-4">
            {pieData.map((entry) => (
              <div key={entry.name} className="flex items-center">
                <div 
                  className="w-3 h-3 rounded-full mr-2" 
                  style={{ backgroundColor: entry.color }}
                ></div>
                <span className="text-sm text-gray-600">{entry.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Current Team Status */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Current Team Status</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {employees.map((emp) => (
            <div key={emp.id} className="p-4 border border-gray-200 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-gray-900">{emp.name}</span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  emp.status === 'working' ? 'bg-success-100 text-success-600' : 'bg-gray-100 text-gray-600'
                }`}>
                  {emp.status === 'working' ? 'Active' : 'Idle'}
                </span>
              </div>
              <div className="text-sm text-gray-600">
                Today: {emp.hoursToday}h
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}