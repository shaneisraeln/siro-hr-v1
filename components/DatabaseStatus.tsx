'use client';

import { useState, useEffect } from 'react';
import { Database, CheckCircle, XCircle, RefreshCw, Users } from 'lucide-react';

export default function DatabaseStatus() {
  const [status, setStatus] = useState<'checking' | 'connected' | 'error'>('checking');
  const [employeeCount, setEmployeeCount] = useState<number>(0);
  const [firms, setFirms] = useState<string[]>([]);
  const [error, setError] = useState<string>('');

  const checkDatabaseStatus = async () => {
    setStatus('checking');
    try {
      // Test database connection by fetching some data
      const response = await fetch('/api/database/status');
      const data = await response.json();
      
      if (response.ok) {
        setStatus('connected');
        setEmployeeCount(data.employeeCount || 0);
        setFirms(data.firms || []);
        setError('');
      } else {
        setStatus('error');
        setError(data.error || 'Unknown error');
      }
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : 'Connection failed');
    }
  };

  useEffect(() => {
    checkDatabaseStatus();
  }, []);

  const getStatusIcon = () => {
    switch (status) {
      case 'checking':
        return <RefreshCw className="w-5 h-5 text-blue-600 animate-spin" />;
      case 'connected':
        return <CheckCircle className="w-5 h-5 text-success-600" />;
      case 'error':
        return <XCircle className="w-5 h-5 text-danger-600" />;
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'checking':
        return 'border-blue-200 bg-blue-50';
      case 'connected':
        return 'border-success-200 bg-success-50';
      case 'error':
        return 'border-danger-200 bg-danger-50';
    }
  };

  return (
    <div className={`card border-2 ${getStatusColor()}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <Database className="w-6 h-6 text-primary-600 mr-3" />
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Neon Database Status</h3>
            <p className="text-sm text-gray-500">Real-time connection to your database</p>
          </div>
        </div>
        <button
          onClick={checkDatabaseStatus}
          className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
        >
          <RefreshCw className={`w-4 h-4 ${status === 'checking' ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            {getStatusIcon()}
            <span className="ml-2 font-medium text-gray-900">
              {status === 'checking' && 'Checking connection...'}
              {status === 'connected' && 'Connected to Neon DB'}
              {status === 'error' && 'Connection failed'}
            </span>
          </div>
        </div>

        {status === 'connected' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center text-sm text-gray-600">
                <Users className="w-4 h-4 mr-2" />
                Total Employees
              </div>
              <span className="font-semibold text-gray-900">{employeeCount}</span>
            </div>
            
            {firms.length > 0 && (
              <div>
                <div className="text-sm font-medium text-gray-700 mb-1">Firms in Database:</div>
                <div className="flex flex-wrap gap-1">
                  {firms.map((firm, index) => (
                    <span 
                      key={index}
                      className="px-2 py-1 bg-primary-100 text-primary-700 text-xs rounded-full"
                    >
                      {firm}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {status === 'error' && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
            <div className="text-sm text-red-800">
              <div className="font-medium mb-1">Connection Error:</div>
              <div className="text-xs">{error}</div>
            </div>
          </div>
        )}

        <div className="text-xs text-gray-500 pt-2 border-t">
          <div>Database: ep-fancy-salad-adcbugax-pooler.c-2.us-east-1.aws.neon.tech</div>
          <div>Schema: neondb</div>
        </div>
      </div>
    </div>
  );
}