'use client';

import { useState } from 'react';
import { Phone, CheckCircle, XCircle } from 'lucide-react';

interface ManualCallTesterProps {
  employees: any[];
}

export default function ManualCallTester({ employees }: ManualCallTesterProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [lastCallResult, setLastCallResult] = useState<any>(null);

  const makeTestCall = async (employee: any) => {
    setIsLoading(true);
    setLastCallResult(null);
    
    try {
      console.log(`📞 Making test call to ${employee.name}...`);
      
      const response = await fetch('/api/test-call-pavithra', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      const result = await response.json();
      setLastCallResult(result);
      
      if (result.success) {
        console.log(`✅ Call successful! SID: ${result.callSid}`);
      } else {
        console.error(`❌ Call failed: ${result.error}`);
      }
    } catch (error) {
      console.error('❌ Call request failed:', error);
      setLastCallResult({
        success: false,
        error: 'Network error or server unavailable'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const employeesWithPhones = employees.filter(emp => emp.phoneNumber);

  return (
    <div className="card">
      <div className="flex items-center mb-6">
        <Phone className="w-6 h-6 text-primary-600 mr-3" />
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Manual Call Tester</h3>
          <p className="text-sm text-gray-500">Test Twilio integration with direct calls</p>
        </div>
      </div>

      {employeesWithPhones.length === 0 ? (
        <div className="text-center py-8">
          <Phone className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No employees with phone numbers found</p>
          <p className="text-sm text-gray-500 mt-2">Add phone numbers to test calling functionality</p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Call Result Display */}
          {lastCallResult && (
            <div className={`p-4 rounded-lg border ${
              lastCallResult.success 
                ? 'bg-green-50 border-green-200' 
                : 'bg-red-50 border-red-200'
            }`}>
              <div className="flex items-center">
                {lastCallResult.success ? (
                  <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-600 mr-2" />
                )}
                <div className="flex-1">
                  <p className={`font-medium ${
                    lastCallResult.success ? 'text-green-800' : 'text-red-800'
                  }`}>
                    {lastCallResult.success ? 'Call Initiated Successfully!' : 'Call Failed'}
                  </p>
                  {lastCallResult.success ? (
                    <div className="text-sm text-green-700 mt-1">
                      <p>Call SID: {lastCallResult.callSid}</p>
                      <p>To: {lastCallResult.user?.name} ({lastCallResult.callDetails?.to})</p>
                      <p>Status: {lastCallResult.callDetails?.status}</p>
                    </div>
                  ) : (
                    <p className="text-sm text-red-700 mt-1">
                      {lastCallResult.error || 'Unknown error occurred'}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Employee List */}
          <div className="space-y-2">
            <h4 className="font-medium text-gray-900">Available Employees</h4>
            {employeesWithPhones.map((employee) => (
              <div key={employee.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                <div>
                  <span className="font-medium text-gray-900">{employee.name}</span>
                  <span className="text-sm text-gray-500 ml-2">({employee.phoneNumber})</span>
                </div>
                <button
                  onClick={() => makeTestCall(employee)}
                  disabled={isLoading}
                  className="flex items-center px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Phone className="w-4 h-4 mr-2" />
                  {isLoading ? 'Calling...' : 'Test Call'}
                </button>
              </div>
            ))}
          </div>

          {/* Instructions */}
          <div className="border-t pt-4">
            <h4 className="text-sm font-medium text-gray-900 mb-2">How to Test</h4>
            <div className="text-xs text-gray-500 space-y-1">
              <p>• Click "Test Call" to make a manual call to any employee</p>
              <p>• The call will use your configured Twilio credentials</p>
              <p>• Check the call result above for success/failure status</p>
              <p>• Call SID can be used to track the call in Twilio console</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}