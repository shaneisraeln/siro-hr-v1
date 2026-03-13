'use client';

import { useState, useEffect } from 'react';
import { AlertTriangle, Phone, Clock, Smartphone, TrendingDown, TrendingUp } from 'lucide-react';
import { getProcrastinationReports } from '@/lib/api';

interface ProcrastinationDashboardProps {
  firmName: string;
}

export default function ProcrastinationDashboard({ firmName }: ProcrastinationDashboardProps) {
  const [reports, setReports] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadProcrastinationReports();
  }, [firmName]);

  const loadProcrastinationReports = async () => {
    if (!firmName) return;
    
    setIsLoading(true);
    try {
      const data = await getProcrastinationReports(firmName);
      setReports(data);
    } catch (error) {
      console.error('Failed to load procrastination reports:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getThreatLevel = (report: any) => {
    const score = report.voiceAgentAlerts * 2 + report.timeWasted / 10 + report.appSwitchingBehavior.switchCount / 5;
    if (score > 20) return { level: 'high', color: 'text-red-600 bg-red-50 border-red-200' };
    if (score > 10) return { level: 'medium', color: 'text-yellow-600 bg-yellow-50 border-yellow-200' };
    return { level: 'low', color: 'text-green-600 bg-green-50 border-green-200' };
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900">Procrastination Reports</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card animate-pulse">
              <div className="h-32 bg-gray-200 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Procrastination Reports</h2>
        <div className="text-sm text-gray-500">
          AI Voice Agent Monitoring • Real-time Data
        </div>
      </div>

      {reports.length === 0 ? (
        <div className="card text-center py-12">
          <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No procrastination data available yet</p>
          <p className="text-sm text-gray-500 mt-2">Data will appear as employees use the mobile app</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reports.map((report) => {
            const threat = getThreatLevel(report);
            return (
              <div key={report.employeeId} className={`card border-2 ${threat.color}`}>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-gray-900">{report.employeeName}</h3>
                    <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${threat.color}`}>
                      {threat.level.toUpperCase()} RISK
                    </span>
                  </div>
                  <AlertTriangle className={`w-5 h-5 ${
                    threat.level === 'high' ? 'text-red-500' : 
                    threat.level === 'medium' ? 'text-yellow-500' : 'text-green-500'
                  }`} />
                </div>

                <div className="space-y-3">
                  {/* Voice Agent Alerts */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center text-sm text-gray-600">
                      <Phone className="w-4 h-4 mr-2" />
                      Voice Alerts Today
                    </div>
                    <span className="font-semibold text-red-600">{report.voiceAgentAlerts}</span>
                  </div>

                  {/* Time Wasted */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center text-sm text-gray-600">
                      <Clock className="w-4 h-4 mr-2" />
                      Time Wasted
                    </div>
                    <span className="font-semibold text-orange-600">{report.timeWasted}m</span>
                  </div>

                  {/* App Switching */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center text-sm text-gray-600">
                      <Smartphone className="w-4 h-4 mr-2" />
                      App Switches
                    </div>
                    <span className="font-semibold text-blue-600">{report.appSwitchingBehavior.switchCount}</span>
                  </div>

                  {/* Response Rate */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center text-sm text-gray-600">
                      <Phone className="w-4 h-4 mr-2" />
                      Call Response
                    </div>
                    <div className="text-right">
                      <span className="font-semibold text-green-600">{report.employeeResponses.callsAnswered}</span>
                      <span className="text-gray-400 mx-1">/</span>
                      <span className="font-semibold text-red-600">{report.employeeResponses.callsIgnored}</span>
                    </div>
                  </div>

                  {/* Improvement Indicator */}
                  <div className="flex items-center justify-between pt-2 border-t">
                    <span className="text-sm text-gray-600">Post-call Improvement</span>
                    <div className="flex items-center">
                      {report.employeeResponses.improvementAfterCall ? (
                        <TrendingUp className="w-4 h-4 text-green-500" />
                      ) : (
                        <TrendingDown className="w-4 h-4 text-red-500" />
                      )}
                      <span className={`text-sm ml-1 ${
                        report.employeeResponses.improvementAfterCall ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {report.employeeResponses.improvementAfterCall ? 'Yes' : 'No'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Distracting Apps */}
                {report.appSwitchingBehavior.distractingApps.length > 0 && (
                  <div className="mt-4 pt-3 border-t">
                    <div className="text-xs font-medium text-gray-700 mb-2">Distracting Apps:</div>
                    <div className="flex flex-wrap gap-1">
                      {report.appSwitchingBehavior.distractingApps.slice(0, 3).map((app: string, index: number) => (
                        <span key={index} className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded">
                          {app}
                        </span>
                      ))}
                      {report.appSwitchingBehavior.distractingApps.length > 3 && (
                        <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                          +{report.appSwitchingBehavior.distractingApps.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}