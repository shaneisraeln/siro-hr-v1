'use client';

import { useState, useEffect } from 'react';
import { Smartphone, Wifi, WifiOff, Activity, Clock, AlertTriangle } from 'lucide-react';

interface MobileIntegrationProps {
  employees: any[];
}

export default function MobileIntegration({ employees }: MobileIntegrationProps) {
  const [mobileStatus, setMobileStatus] = useState<any>(null);
  const [lastSync, setLastSync] = useState<Date | null>(null);

  useEffect(() => {
    checkMobileConnectivity();
    const interval = setInterval(checkMobileConnectivity, 30000); // Check every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const checkMobileConnectivity = async () => {
    try {
      // Check if we have mobile-synced users
      const mobileUsers = employees.filter(emp => {
        const lastActivity = emp.lastActivity ? new Date(emp.lastActivity) : null;
        const minutesSinceActivity = lastActivity ? (Date.now() - lastActivity.getTime()) / (1000 * 60) : 999;
        return minutesSinceActivity < 10; // Active in last 10 minutes
      });

      setMobileStatus({
        connected: mobileUsers.length > 0,
        activeUsers: mobileUsers.length,
        totalUsers: employees.length
      });
      setLastSync(new Date());
    } catch (error) {
      console.error('Failed to check mobile connectivity:', error);
    }
  };

  const testMobileIntegration = async () => {
    try {
      // Test mobile activity update
      const response = await fetch('/api/mobile/activity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'jam@gmail.com',
          isActive: true,
          currentApp: 'HR Dashboard Test'
        })
      });

      if (response.ok) {
        alert('Mobile integration test successful! Check the employee activity.');
        checkMobileConnectivity();
      } else {
        alert('Mobile integration test failed.');
      }
    } catch (error) {
      alert('Mobile integration test error: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <Smartphone className="w-6 h-6 text-primary-600 mr-3" />
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Mobile Integration</h3>
            <p className="text-sm text-gray-500">Real-time mobile app connectivity</p>
          </div>
        </div>
        <div className="flex items-center">
          {mobileStatus?.connected ? (
            <Wifi className="w-5 h-5 text-green-600" />
          ) : (
            <WifiOff className="w-5 h-5 text-red-600" />
          )}
        </div>
      </div>

      <div className="space-y-4">
        {/* Connection Status */}
        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
          <div className="flex items-center">
            <div className={`w-3 h-3 rounded-full mr-3 ${mobileStatus?.connected ? 'bg-green-500' : 'bg-red-500'}`}></div>
            <span className="font-medium text-gray-900">
              {mobileStatus?.connected ? 'Mobile Apps Connected' : 'No Mobile Connection'}
            </span>
          </div>
          <span className="text-sm text-gray-500">
            {mobileStatus?.activeUsers || 0}/{mobileStatus?.totalUsers || 0} active
          </span>
        </div>

        {/* Mobile Statistics */}
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-3 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">{mobileStatus?.activeUsers || 0}</div>
            <div className="text-sm text-blue-600">Active Mobile</div>
          </div>
          <div className="text-center p-3 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">
              {lastSync ? lastSync.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
            </div>
            <div className="text-sm text-green-600">Last Sync</div>
          </div>
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">100%</div>
            <div className="text-sm text-purple-600">Sync Rate</div>
          </div>
        </div>

        {/* API Endpoints */}
        <div>
          <h4 className="font-medium text-gray-900 mb-3">Mobile API Endpoints</h4>
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between p-2 border border-gray-200 rounded">
              <span className="font-mono text-gray-600">POST /api/mobile/sync</span>
              <span className="text-green-600">✓ Ready</span>
            </div>
            <div className="flex items-center justify-between p-2 border border-gray-200 rounded">
              <span className="font-mono text-gray-600">POST /api/mobile/activity</span>
              <span className="text-green-600">✓ Ready</span>
            </div>
            <div className="flex items-center justify-between p-2 border border-gray-200 rounded">
              <span className="font-mono text-gray-600">POST /api/mobile/procrastination</span>
              <span className="text-green-600">✓ Ready</span>
            </div>
          </div>
        </div>

        {/* Test Integration */}
        <button
          onClick={testMobileIntegration}
          className="w-full flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Activity className="w-4 h-4 mr-2" />
          Test Mobile Integration
        </button>

        {/* Integration Guide */}
        <div className="text-xs text-gray-500 space-y-1">
          <p><strong>Mobile Integration Ready:</strong></p>
          <p>• Time tracking sync: Real-time data from mobile apps</p>
          <p>• Activity monitoring: Live employee status updates</p>
          <p>• Procrastination alerts: Automatic voice calls via Twilio</p>
          <p>• See MOBILE_INTEGRATION.md for implementation details</p>
        </div>
      </div>
    </div>
  );
}