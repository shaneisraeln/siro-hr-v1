'use client';

import { useState } from 'react';
import { Bug, RefreshCw, AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import { getTeamMembers } from '@/lib/api';
import { getCurrentUser } from '@/lib/auth';

export default function ApiDebugPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [debugInfo, setDebugInfo] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const runDiagnostics = async () => {
    setIsLoading(true);
    const user = getCurrentUser();
    
    const diagnostics: {
      timestamp: string;
      user: any;
      apiBaseUrl: string;
      tests: Array<{
        name: string;
        status: string;
        details: string;
        url?: string;
        [key: string]: any;
      }>;
    } = {
      timestamp: new Date().toISOString(),
      user: user,
      apiBaseUrl: 'http://localhost:3000/api/worktrack',
      tests: []
    };

    try {
      // Test 1: Check if API is reachable
      console.log('🔍 Testing API connectivity...');
      try {
        const response = await fetch('http://localhost:3000/api/worktrack/health', {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' }
        });
        
        diagnostics.tests.push({
          name: 'API Health Check',
          status: response.ok ? 'success' : 'error',
          details: `Status: ${response.status} ${response.statusText}`,
          url: 'http://localhost:3000/api/worktrack/health'
        });
      } catch (error) {
        diagnostics.tests.push({
          name: 'API Health Check',
          status: 'error',
          details: `Connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
          url: 'http://localhost:3000/api/worktrack/health'
        });
      }

      // Test 2: Test team members endpoint
      if (user?.firmName) {
        console.log(`🔍 Testing team members endpoint for firm: ${user.firmName}`);
        try {
          const employees = await getTeamMembers(user.firmName);
          diagnostics.tests.push({
            name: 'Team Members Endpoint',
            status: 'success',
            details: `Found ${employees.length} employees`,
            data: employees,
            url: `http://localhost:3000/api/worktrack/hr/users/${encodeURIComponent(user.firmName)}`
          });
        } catch (error) {
          diagnostics.tests.push({
            name: 'Team Members Endpoint',
            status: 'error',
            details: error instanceof Error ? error.message : 'Unknown error',
            url: `http://localhost:3000/api/worktrack/hr/users/${encodeURIComponent(user.firmName)}`
          });
        }
      }

      // Test 3: Check different firm name variations
      const firmVariations = [
        user?.firmName,
        user?.firmName?.toLowerCase(),
        user?.firmName?.toUpperCase(),
        'Your Company Name',
        'Test Company'
      ].filter(Boolean);

      for (const firmName of firmVariations) {
        if (!firmName) continue;
        
        try {
          console.log(`🔍 Testing firm name variation: "${firmName}"`);
          const employees = await getTeamMembers(firmName);
          diagnostics.tests.push({
            name: `Firm Name Test: "${firmName}"`,
            status: employees.length > 0 ? 'success' : 'warning',
            details: `Found ${employees.length} employees`,
            data: employees.slice(0, 3), // Show first 3 employees
            url: `http://localhost:3000/api/worktrack/hr/users/${encodeURIComponent(firmName)}`
          });
        } catch (error) {
          diagnostics.tests.push({
            name: `Firm Name Test: "${firmName}"`,
            status: 'error',
            details: error instanceof Error ? error.message : 'Unknown error',
            url: `http://localhost:3000/api/worktrack/hr/users/${encodeURIComponent(firmName)}`
          });
        }
      }

      setDebugInfo(diagnostics);
    } catch (error) {
      console.error('Diagnostics failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success': return <CheckCircle className="w-4 h-4 text-success-600" />;
      case 'warning': return <AlertCircle className="w-4 h-4 text-warning-600" />;
      case 'error': return <XCircle className="w-4 h-4 text-danger-600" />;
      default: return <AlertCircle className="w-4 h-4 text-gray-400" />;
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 bg-primary-600 hover:bg-primary-700 text-white p-3 rounded-full shadow-lg transition-colors z-50"
        title="API Debug Panel"
      >
        <Bug className="w-5 h-5" />
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 w-96 bg-white rounded-lg shadow-xl border border-gray-200 z-50 max-h-96 overflow-hidden">
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className="flex items-center">
          <Bug className="w-5 h-5 text-primary-600 mr-2" />
          <h3 className="font-semibold text-gray-900">API Debug Panel</h3>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={runDiagnostics}
            disabled={isLoading}
            className="p-1 text-gray-500 hover:text-gray-700 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => setIsOpen(false)}
            className="p-1 text-gray-500 hover:text-gray-700"
          >
            ×
          </button>
        </div>
      </div>

      <div className="p-4 overflow-y-auto max-h-80">
        {!debugInfo ? (
          <div className="text-center py-8">
            <Bug className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-600 mb-4">Click "Run Diagnostics" to check API connectivity</p>
            <button
              onClick={runDiagnostics}
              disabled={isLoading}
              className="btn-primary text-sm"
            >
              {isLoading ? 'Running...' : 'Run Diagnostics'}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="text-xs text-gray-500 mb-3">
              Last run: {new Date(debugInfo.timestamp).toLocaleTimeString()}
            </div>
            
            {debugInfo.tests.map((test: any, index: number) => (
              <div key={index} className="border border-gray-200 rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center">
                    {getStatusIcon(test.status)}
                    <span className="text-sm font-medium text-gray-900 ml-2">
                      {test.name}
                    </span>
                  </div>
                </div>
                
                <div className="text-xs text-gray-600 mb-2">
                  {test.details}
                </div>
                
                {test.url && (
                  <div className="text-xs text-blue-600 mb-2 break-all">
                    {test.url}
                  </div>
                )}
                
                {test.data && test.data.length > 0 && (
                  <div className="text-xs bg-gray-50 rounded p-2 mt-2">
                    <div className="font-medium mb-1">Sample Data:</div>
                    <pre className="text-xs overflow-x-auto">
                      {JSON.stringify(test.data, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}