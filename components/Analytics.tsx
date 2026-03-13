'use client';

import { ActivityData, AppUsage } from '@/types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface AnalyticsProps {
  weeklyData: ActivityData[];
  appUsage: AppUsage[];
}

const COLORS = {
  productive: '#22c55e',
  distracted: '#f59e0b',
  primary: '#3b82f6'
};

export default function Analytics({ weeklyData, appUsage }: AnalyticsProps) {
  const totalHours = weeklyData.reduce((sum, day) => sum + day.hours, 0);
  const totalProductive = weeklyData.reduce((sum, day) => sum + day.productive, 0);
  const totalDistracted = weeklyData.reduce((sum, day) => sum + day.distracted, 0);
  
  const productivityRate = Math.round((totalProductive / totalHours) * 100);

  const pieData = [
    { name: 'Productive', value: totalProductive, color: COLORS.productive },
    { name: 'Distracted', value: totalDistracted, color: COLORS.distracted }
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Productivity Analytics</h2>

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
              <p className="text-sm font-medium text-gray-600">Productive Hours</p>
              <p className="text-2xl font-bold text-success-600">{totalProductive.toFixed(1)}h</p>
            </div>
            <div className="w-12 h-12 bg-success-100 rounded-lg flex items-center justify-center">
              <span className="text-success-600 font-bold">P</span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Distracted Hours</p>
              <p className="text-2xl font-bold text-warning-600">{totalDistracted.toFixed(1)}h</p>
            </div>
            <div className="w-12 h-12 bg-warning-100 rounded-lg flex items-center justify-center">
              <span className="text-warning-600 font-bold">D</span>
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
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Weekly Working Hours</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="productive" stackId="a" fill={COLORS.productive} name="Productive" />
              <Bar dataKey="distracted" stackId="a" fill={COLORS.distracted} name="Distracted" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Productivity Distribution */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Productivity Distribution</h3>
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

      {/* Application Usage */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Application Usage Distribution</h3>
        <div className="space-y-3">
          {appUsage.map((app) => (
            <div key={app.name} className="flex items-center justify-between">
              <div className="flex items-center">
                <div 
                  className={`w-3 h-3 rounded-full mr-3 ${
                    app.category === 'productive' ? 'bg-success-500' : 'bg-warning-500'
                  }`}
                ></div>
                <span className="text-sm font-medium text-gray-900">{app.name}</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-32 bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${
                      app.category === 'productive' ? 'bg-success-500' : 'bg-warning-500'
                    }`}
                    style={{ width: `${(app.hours / Math.max(...appUsage.map(a => a.hours))) * 100}%` }}
                  ></div>
                </div>
                <span className="text-sm text-gray-600 w-12 text-right">{app.hours}h</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}