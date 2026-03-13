'use client';

import { useState } from 'react';
import { Building, Search, AlertCircle } from 'lucide-react';
import { getTeamMembers } from '@/lib/api';

interface FirmNameCheckerProps {
  currentFirmName: string;
  onFirmNameUpdate: (newFirmName: string) => void;
}

export default function FirmNameChecker({ currentFirmName, onFirmNameUpdate }: FirmNameCheckerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputFirmName, setInputFirmName] = useState(currentFirmName);
  const [testResults, setTestResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const commonFirmNames = [
    'Your Company Name',
    'Test Company',
    'Demo Company',
    'WorkTrack Demo',
    currentFirmName,
    currentFirmName?.toLowerCase(),
    currentFirmName?.toUpperCase(),
    currentFirmName?.replace(/\s+/g, ''),
    currentFirmName?.replace(/\s+/g, '_'),
    currentFirmName?.replace(/\s+/g, '-')
  ].filter((name, index, arr) => name && arr.indexOf(name) === index);

  const testSingleFirmName = async (firmName: string) => {
    try {
      console.log(`🔍 Testing firm name: "${firmName}"`);
      const employees = await getTeamMembers(firmName);
      return {
        firmName,
        success: true,
        employeeCount: employees.length,
        employees: employees.slice(0, 3) // Show first 3 employees
      };
    } catch (error) {
      return {
        firmName,
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        employeeCount: 0
      };
    }
  };

  const runTests = async () => {
    setIsLoading(true);
    const results = [];
    
    for (const firmName of commonFirmNames) {
      const result = await testSingleFirmName(firmName);
      results.push(result);
    }
    
    setTestResults(results);
    setIsLoading(false);
  };

  const handleSelectFirmName = (firmName: string) => {
    onFirmNameUpdate(firmName);
    setIsOpen(false);
  };

  if (!isOpen) {
    return (
      <div className="card">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Building className="w-5 h-5 text-primary-600 mr-3" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Firm Configuration</h3>
              <p className="text-sm text-gray-500">Current: {currentFirmName}</p>
            </div>
          </div>
          <button
            onClick={() => setIsOpen(true)}
            className="btn-secondary"
          >
            <Search className="w-4 h-4 mr-2" />
            Test Firm Names
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <Building className="w-6 h-6 text-primary-600 mr-3" />
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Firm Name Tester</h3>
            <p className="text-sm text-gray-500">Find the correct firm name for API calls</p>
          </div>
        </div>
        <button
          onClick={() => setIsOpen(false)}
          className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
        >
          ×
        </button>
      </div>

      <div className="space-y-4">
        <div className="flex space-x-2">
          <input
            type="text"
            value={inputFirmName}
            onChange={(e) => setInputFirmName(e.target.value)}
            placeholder="Enter firm name to test"
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
          <button
            onClick={() => testSingleFirmName(inputFirmName).then(result => setTestResults([result]))}
            className="btn-primary"
            disabled={isLoading}
          >
            Test
          </button>
        </div>

        <button
          onClick={runTests}
          disabled={isLoading}
          className="w-full btn-secondary"
        >
          {isLoading ? 'Testing all variations...' : 'Test All Common Variations'}
        </button>

        {testResults.length > 0 && (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            <h4 className="font-medium text-gray-900">Test Results:</h4>
            {testResults.map((result, index) => (
              <div 
                key={index} 
                className={`p-3 rounded-lg border ${
                  result.success && result.employeeCount > 0
                    ? 'border-success-200 bg-success-50'
                    : result.success
                    ? 'border-warning-200 bg-warning-50'
                    : 'border-gray-200 bg-gray-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-sm">"{result.firmName}"</div>
                    <div className="text-xs text-gray-600">
                      {result.success 
                        ? `${result.employeeCount} employees found`
                        : `Error: ${result.error}`
                      }
                    </div>
                  </div>
                  {result.success && result.employeeCount > 0 && (
                    <button
                      onClick={() => handleSelectFirmName(result.firmName)}
                      className="text-xs bg-success-600 text-white px-2 py-1 rounded hover:bg-success-700"
                    >
                      Use This
                    </button>
                  )}
                </div>
                
                {result.employees && result.employees.length > 0 && (
                  <div className="mt-2 text-xs">
                    <div className="font-medium mb-1">Sample employees:</div>
                    {result.employees.map((emp: any, empIndex: number) => (
                      <div key={empIndex} className="text-gray-600">
                        • {emp.name} ({emp.email})
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="bg-blue-50 p-3 rounded-lg">
          <div className="flex items-start">
            <AlertCircle className="w-4 h-4 text-blue-600 mr-2 mt-0.5" />
            <div className="text-sm text-blue-800">
              <div className="font-medium mb-1">Troubleshooting Tips:</div>
              <ul className="text-xs space-y-1">
                <li>• Check if the firm name matches exactly in your WorkTrack API</li>
                <li>• Try variations with different cases (uppercase/lowercase)</li>
                <li>• Check for spaces, underscores, or hyphens</li>
                <li>• Ensure the new user is properly associated with the firm</li>
                <li>• Verify the API is running on http://localhost:3000</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}