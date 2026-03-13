'use client';

import { Project } from '@/types';
import { FolderOpen, Users, Clock, TrendingUp } from 'lucide-react';

interface ProjectReportsProps {
  projects: Project[];
  employees: any[];
}

export default function ProjectReports({ projects, employees }: ProjectReportsProps) {
  const getEmployeeName = (id: string) => {
    const employee = employees.find(emp => emp.id === id);
    return employee ? employee.name : 'Unknown';
  };

  const getCompletionColor = (rate: number) => {
    if (rate >= 80) return 'text-success-600 bg-success-100';
    if (rate >= 60) return 'text-warning-600 bg-warning-100';
    return 'text-danger-600 bg-danger-100';
  };

  const totalHours = projects.reduce((sum, project) => sum + project.totalHours, 0);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Project Time Reports</h2>
        <div className="text-sm text-gray-500">
          Total: {totalHours} hours across {projects.length} projects
        </div>
      </div>

      {/* Project Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map((project) => (
          <div key={project.id} className="card hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center mr-3">
                  <FolderOpen className="w-5 h-5 text-primary-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{project.name}</h3>
                  <p className="text-sm text-gray-500">{project.teamMembers.length} team members</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center text-sm text-gray-600">
                  <Clock className="w-4 h-4 mr-2" />
                  Total Hours
                </div>
                <span className="font-semibold">{project.totalHours}h</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center text-sm text-gray-600">
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Completion
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCompletionColor(project.completionRate)}`}>
                  {project.completionRate}%
                </span>
              </div>

              <div>
                <div className="flex items-center text-sm text-gray-600 mb-2">
                  <Users className="w-4 h-4 mr-2" />
                  Team Members
                </div>
                <div className="space-y-1">
                  {project.teamMembers.map((memberId) => (
                    <div key={memberId} className="text-sm text-gray-900">
                      {getEmployeeName(memberId)}
                    </div>
                  ))}
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${project.completionRate}%` }}
                ></div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Project Hours Distribution Chart */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Project Hours Distribution</h3>
        <div className="space-y-4">
          {projects.map((project) => {
            const percentage = (project.totalHours / totalHours) * 100;
            return (
              <div key={project.id} className="flex items-center justify-between">
                <div className="flex items-center flex-1">
                  <div className="w-4 h-4 bg-primary-500 rounded mr-3"></div>
                  <span className="text-sm font-medium text-gray-900 min-w-0 flex-1">
                    {project.name}
                  </span>
                </div>
                <div className="flex items-center space-x-4 ml-4">
                  <div className="w-32 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-primary-500 h-2 rounded-full"
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                  <span className="text-sm text-gray-600 w-16 text-right">
                    {project.totalHours}h ({percentage.toFixed(1)}%)
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Task Completion Rates */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Task Completion Rates</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {projects.map((project) => (
            <div key={project.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-gray-900">{project.name}</h4>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCompletionColor(project.completionRate)}`}>
                  {project.completionRate}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className={`h-3 rounded-full transition-all duration-500 ${
                    project.completionRate >= 80 ? 'bg-success-500' :
                    project.completionRate >= 60 ? 'bg-warning-500' : 'bg-danger-500'
                  }`}
                  style={{ width: `${project.completionRate}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-xs text-gray-500 mt-2">
                <span>0%</span>
                <span>100%</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}