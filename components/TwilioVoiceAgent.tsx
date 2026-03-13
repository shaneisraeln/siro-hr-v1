'use client';

import { useState, useEffect } from 'react';
import { Phone, Play, Square, Settings, BarChart3, Users, AlertTriangle } from 'lucide-react';

interface TwilioVoiceAgentProps {
  employees: any[];
  firmName: string;
}

export default function TwilioVoiceAgent({ employees, firmName }: TwilioVoiceAgentProps) {
  const [isConfigured, setIsConfigured] = useState(false);
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [showConfig, setShowConfig] = useState(false);
  const [config, setConfig] = useState({
    accountSid: '',
    authToken: '',
    fromNumber: '',
    intervalMinutes: 2
  });
  const [callStats, setCallStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Auto-configure with environment variables
    const autoConfig = {
      accountSid: process.env.NEXT_PUBLIC_TWILIO_ACCOUNT_SID || 'your_twilio_account_sid',
      authToken: process.env.NEXT_PUBLIC_TWILIO_AUTH_TOKEN || 'your_twilio_auth_token',
      fromNumber: process.env.NEXT_PUBLIC_TWILIO_FROM_NUMBER || '+1234567890',
      intervalMinutes: 2
    };
    
    // Always use environment variables for configuration
    setConfig(autoConfig);
    localStorage.setItem('twilioVoiceConfig', JSON.stringify(autoConfig));
    setIsConfigured(true);
    console.log('🔧 Auto-configured Twilio with environment variables');
    
    loadCallStats();
    
    // Auto-initialize Twilio service
    initializeTwilioService();
  }, [firmName]);

  const initializeTwilioService = async () => {
    try {
      console.log('🚀 Initializing Twilio service...');
      const response = await fetch('/api/twilio/init', { method: 'POST' });
      const data = await response.json();
      
      if (data.success) {
        setIsMonitoring(true);
        console.log('✅ Twilio service initialized successfully');
      } else {
        console.error('❌ Failed to initialize Twilio:', data.error);
      }
    } catch (error) {
      console.error('❌ Failed to initialize Twilio:', error);
    }
  };

  const loadCallStats = async () => {
    try {
      const response = await fetch(`/api/twilio/call-stats?companyName=${encodeURIComponent(firmName)}`);
      if (response.ok) {
        const data = await response.json();
        setCallStats(data.stats);
      }
    } catch (error) {
      console.error('Failed to load call stats:', error);
    }
  };

  const handleConfigSave = async () => {
    if (!config.accountSid || !config.authToken || !config.fromNumber) {
      alert('Please fill in all Twilio configuration fields');
      return;
    }

    setIsLoading(true);
    try {
      localStorage.setItem('twilioVoiceConfig', JSON.stringify(config));
      setIsConfigured(true);
      setShowConfig(false);
      
      // Test the configuration by starting monitoring
      await startMonitoring();
    } catch (error) {
      console.error('Failed to save config:', error);
      alert('Failed to save configuration');
    } finally {
      setIsLoading(false);
    }
  };

  const startMonitoring = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/twilio/start-monitoring', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      });

      if (response.ok) {
        setIsMonitoring(true);
        console.log('✅ Voice agent monitoring started');
        loadCallStats();
      } else {
        const error = await response.json();
        alert(`Failed to start monitoring: ${error.error}`);
      }
    } catch (error) {
      console.error('Failed to start monitoring:', error);
      alert('Failed to start monitoring');
    } finally {
      setIsLoading(false);
    }
  };

  const stopMonitoring = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/twilio/start-monitoring', {
        method: 'DELETE'
      });

      if (response.ok) {
        setIsMonitoring(false);
        console.log('⏹️ Voice agent monitoring stopped');
      }
    } catch (error) {
      console.error('Failed to stop monitoring:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const simulateProcrastination = async (employeeId: string) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/twilio/simulate-procrastination', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          userId: employeeId, 
          wastedMinutes: 20 
        })
      });

      if (response.ok) {
        console.log('🎭 Procrastination simulated');
        setTimeout(loadCallStats, 2000); // Reload stats after 2 seconds
      } else {
        const error = await response.json();
        alert(`Failed to simulate: ${error.error}`);
      }
    } catch (error) {
      console.error('Failed to simulate procrastination:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (showConfig) {
    return (
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Twilio Voice Agent Configuration</h3>
          <button
            onClick={() => setShowConfig(false)}
            className="text-gray-500 hover:text-gray-700"
          >
            ×
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Twilio Account SID
            </label>
            <input
              type="text"
              value={config.accountSid}
              onChange={(e) => setConfig(prev => ({ ...prev, accountSid: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Auth Token
            </label>
            <input
              type="password"
              value={config.authToken}
              onChange={(e) => setConfig(prev => ({ ...prev, authToken: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Your Twilio Auth Token"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              From Phone Number
            </label>
            <input
              type="tel"
              value={config.fromNumber}
              onChange={(e) => setConfig(prev => ({ ...prev, fromNumber: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="+1234567890"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Check Interval (minutes)
            </label>
            <select
              value={config.intervalMinutes}
              onChange={(e) => setConfig(prev => ({ ...prev, intervalMinutes: parseInt(e.target.value) }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value={1}>1 minute (testing)</option>
              <option value={2}>2 minutes</option>
              <option value={5}>5 minutes</option>
              <option value={10}>10 minutes</option>
            </select>
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              onClick={handleConfigSave}
              disabled={isLoading}
              className="btn-primary flex-1"
            >
              {isLoading ? 'Saving...' : 'Save & Start Monitoring'}
            </button>
            <button
              onClick={() => setShowConfig(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <Phone className="w-6 h-6 text-primary-600 mr-3" />
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Twilio Voice Agent</h3>
            <p className="text-sm text-gray-500">Automated productivity calls</p>
          </div>
        </div>
        <button
          onClick={() => setShowConfig(true)}
          className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
        >
          <Settings className="w-5 h-5" />
        </button>
      </div>

      {!isConfigured ? (
        <div className="text-center py-8">
          <Phone className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-4">Twilio Voice Agent not configured</p>
          <button
            onClick={() => setShowConfig(true)}
            className="btn-primary"
          >
            Configure Twilio
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Control Panel */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center">
              <div className={`w-3 h-3 rounded-full mr-3 ${isMonitoring ? 'bg-green-500' : 'bg-gray-400'}`}></div>
              <span className="font-medium text-gray-900">
                {isMonitoring ? 'Monitoring Active' : 'Monitoring Stopped'}
              </span>
            </div>
            <div className="flex space-x-2">
              {!isMonitoring ? (
                <button
                  onClick={startMonitoring}
                  disabled={isLoading}
                  className="flex items-center px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                >
                  <Play className="w-4 h-4 mr-2" />
                  {isLoading ? 'Starting...' : 'Start'}
                </button>
              ) : (
                <button
                  onClick={stopMonitoring}
                  disabled={isLoading}
                  className="flex items-center px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                >
                  <Square className="w-4 h-4 mr-2" />
                  {isLoading ? 'Stopping...' : 'Stop'}
                </button>
              )}
            </div>
          </div>

          {/* Call Statistics */}
          {callStats && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{callStats.totalCalls}</div>
                <div className="text-sm text-blue-600">Total Calls</div>
              </div>
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{callStats.answeredCalls}</div>
                <div className="text-sm text-green-600">Answered</div>
              </div>
              <div className="text-center p-3 bg-red-50 rounded-lg">
                <div className="text-2xl font-bold text-red-600">{callStats.missedCalls}</div>
                <div className="text-sm text-red-600">Missed</div>
              </div>
              <div className="text-center p-3 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">{callStats.responseRate}%</div>
                <div className="text-sm text-purple-600">Response Rate</div>
              </div>
            </div>
          )}

          {/* Employee Testing */}
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Test Procrastination Detection</h4>
            <div className="space-y-2">
              {employees.filter(emp => emp.phoneNumber).slice(0, 3).map((employee) => (
                <div key={employee.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <div>
                    <span className="font-medium text-gray-900">{employee.name}</span>
                    <span className="text-sm text-gray-500 ml-2">({employee.phoneNumber})</span>
                  </div>
                  <button
                    onClick={() => simulateProcrastination(employee.id)}
                    disabled={isLoading}
                    className="flex items-center px-3 py-1 text-sm bg-orange-100 text-orange-700 rounded hover:bg-orange-200 disabled:opacity-50"
                  >
                    <AlertTriangle className="w-4 h-4 mr-1" />
                    Simulate Procrastination
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Settings Summary */}
          <div className="border-t pt-4">
            <h4 className="text-sm font-medium text-gray-900 mb-2">Current Settings</h4>
            <div className="text-xs text-gray-500 space-y-1">
              <p>• Checking every {config.intervalMinutes} minute(s)</p>
              <p>• Calls after 10 minutes of inactivity</p>
              <p>• Calls after 15 minutes of time waste</p>
              <p>• 30-minute cooldown between calls</p>
              <p>• From: {config.fromNumber}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}