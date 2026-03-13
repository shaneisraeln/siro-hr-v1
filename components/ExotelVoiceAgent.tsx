'use client';

import { useState, useEffect } from 'react';
import { Phone, Play, Square, Settings, BarChart3, Users, AlertTriangle, CheckCircle } from 'lucide-react';

interface ExotelVoiceAgentProps {
  employees: any[];
  firmName: string;
}

export default function ExotelVoiceAgent({ employees, firmName }: ExotelVoiceAgentProps) {
  const [isConfigured, setIsConfigured] = useState(false);
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [showConfig, setShowConfig] = useState(false);
  const [config, setConfig] = useState({
    accountSid: '',
    apiKey: '',
    apiToken: '',
    subdomain: '',
    fromNumber: '',
    intervalMinutes: 2
  });
  const [callStats, setCallStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [lastCallResult, setLastCallResult] = useState<any>(null);

  useEffect(() => {
    // Auto-configure with demo Exotel credentials
    const autoConfig = {
      accountSid: process.env.NEXT_PUBLIC_EXOTEL_ACCOUNT_SID || 'demo_account_sid',
      apiKey: process.env.NEXT_PUBLIC_EXOTEL_API_KEY || 'demo_api_key',
      apiToken: process.env.NEXT_PUBLIC_EXOTEL_API_TOKEN || 'demo_api_token',
      subdomain: process.env.NEXT_PUBLIC_EXOTEL_SUBDOMAIN || 'demo',
      fromNumber: process.env.NEXT_PUBLIC_EXOTEL_FROM_NUMBER || '+911234567890',
      intervalMinutes: 2
    };
    
    // Always use the provided configuration
    setConfig(autoConfig);
    localStorage.setItem('exotelVoiceConfig', JSON.stringify(autoConfig));
    setIsConfigured(true);
    console.log('🔧 Auto-configured Exotel with provided credentials');
    
    loadCallStats();
    
    // Auto-initialize Exotel service
    initializeExotelService();
  }, [firmName]);

  const initializeExotelService = async () => {
    try {
      console.log('🚀 Initializing Exotel service...');
      const response = await fetch('/api/exotel/init', { method: 'POST' });
      const data = await response.json();
      
      if (data.success) {
        setIsMonitoring(true);
        console.log('✅ Exotel service initialized successfully');
      } else {
        console.error('❌ Failed to initialize Exotel:', data.error);
      }
    } catch (error) {
      console.error('❌ Failed to initialize Exotel:', error);
    }
  };

  const loadCallStats = async () => {
    try {
      const response = await fetch(`/api/exotel/call-status?companyName=${encodeURIComponent(firmName)}`);
      if (response.ok) {
        const data = await response.json();
        setCallStats(data.stats);
      }
    } catch (error) {
      console.error('Failed to load call stats:', error);
    }
  };

  const handleConfigSave = async () => {
    if (!config.accountSid || !config.apiKey || !config.apiToken || !config.subdomain || !config.fromNumber) {
      alert('Please fill in all Exotel configuration fields');
      return;
    }

    setIsLoading(true);
    try {
      localStorage.setItem('exotelVoiceConfig', JSON.stringify(config));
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
      const response = await fetch('/api/exotel/start-monitoring', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      });

      if (response.ok) {
        setIsMonitoring(true);
        console.log('✅ Exotel voice agent monitoring started');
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
      const response = await fetch('/api/exotel/start-monitoring', {
        method: 'DELETE'
      });

      if (response.ok) {
        setIsMonitoring(false);
        console.log('⏹️ Exotel voice agent monitoring stopped');
      }
    } catch (error) {
      console.error('Failed to stop monitoring:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const callJane = async () => {
    setIsLoading(true);
    setLastCallResult(null);
    
    try {
      console.log('📞 Making call to Jane via Exotel...');
      
      const response = await fetch('/api/exotel/call-jane', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      const result = await response.json();
      setLastCallResult(result);
      
      if (result.success) {
        console.log(`✅ Call to Jane successful! SID: ${result.callSid}`);
        setTimeout(loadCallStats, 2000); // Reload stats after 2 seconds
      } else {
        console.error(`❌ Call to Jane failed: ${result.error}`);
      }
    } catch (error) {
      console.error('❌ Call to Jane request failed:', error);
      setLastCallResult({
        success: false,
        error: 'Network error or server unavailable'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const callShane = async () => {
    setIsLoading(true);
    setLastCallResult(null);
    
    try {
      console.log('📞 Making call to Shane via Exotel...');
      
      const response = await fetch('/api/exotel/call-shane', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      const result = await response.json();
      setLastCallResult(result);
      
      if (result.success) {
        console.log(`✅ Call to Shane successful! SID: ${result.callSid}`);
        setTimeout(loadCallStats, 2000); // Reload stats after 2 seconds
      } else {
        console.error(`❌ Call to Shane failed: ${result.error}`);
      }
    } catch (error) {
      console.error('❌ Call to Shane request failed:', error);
      setLastCallResult({
        success: false,
        error: 'Network error or server unavailable'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const simulateProcrastination = async (employeeId: string) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/exotel/simulate-procrastination', {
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
          <h3 className="text-lg font-semibold text-gray-900">Exotel Voice Agent Configuration</h3>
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
              Exotel Account SID
            </label>
            <input
              type="text"
              value={config.accountSid}
              onChange={(e) => setConfig(prev => ({ ...prev, accountSid: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="your_exotel_account_sid"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              API Key
            </label>
            <input
              type="text"
              value={config.apiKey}
              onChange={(e) => setConfig(prev => ({ ...prev, apiKey: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Your Exotel API Key"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              API Token
            </label>
            <input
              type="password"
              value={config.apiToken}
              onChange={(e) => setConfig(prev => ({ ...prev, apiToken: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Your Exotel API Token"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Subdomain
            </label>
            <input
              type="text"
              value={config.subdomain}
              onChange={(e) => setConfig(prev => ({ ...prev, subdomain: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="your_subdomain"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              From Phone Number (Virtual Number)
            </label>
            <input
              type="tel"
              value={config.fromNumber}
              onChange={(e) => setConfig(prev => ({ ...prev, fromNumber: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="+911234567890"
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
            <h3 className="text-lg font-semibold text-gray-900">Exotel Voice Agent</h3>
            <p className="text-sm text-gray-500">Automated productivity calls via Exotel</p>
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
          <p className="text-gray-600 mb-4">Exotel Voice Agent not configured</p>
          <button
            onClick={() => setShowConfig(true)}
            className="btn-primary"
          >
            Configure Exotel
          </button>
        </div>
      ) : (
        <div className="space-y-6">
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
                  <AlertTriangle className="w-5 h-5 text-red-600 mr-2" />
                )}
                <div className="flex-1">
                  <p className={`font-medium ${
                    lastCallResult.success ? 'text-green-800' : 'text-red-800'
                  }`}>
                    {lastCallResult.success ? 'Exotel Call Initiated Successfully!' : 'Exotel Call Failed'}
                  </p>
                  {lastCallResult.success ? (
                    <div className="text-sm text-green-700 mt-1">
                      <p>Call SID: {lastCallResult.callSid}</p>
                      <p>To: {lastCallResult.user?.name} ({lastCallResult.callDetails?.to})</p>
                      <p>Provider: {lastCallResult.callDetails?.provider}</p>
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

          {/* Control Panel */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center">
              <div className={`w-3 h-3 rounded-full mr-3 ${isMonitoring ? 'bg-green-500' : 'bg-gray-400'}`}></div>
              <span className="font-medium text-gray-900">
                {isMonitoring ? 'Exotel Monitoring Active' : 'Monitoring Stopped'}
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

          {/* Direct Call Buttons */}
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Direct Calls via Exotel</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <button
                onClick={callJane}
                disabled={isLoading}
                className="flex items-center justify-center px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                <Phone className="w-4 h-4 mr-2" />
                {isLoading ? 'Calling...' : 'Call Jane (India)'}
              </button>
              <button
                onClick={callShane}
                disabled={isLoading}
                className="flex items-center justify-center px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50"
              >
                <Phone className="w-4 h-4 mr-2" />
                {isLoading ? 'Calling...' : 'Call Shane (US)'}
              </button>
            </div>
          </div>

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

          {/* Exotel Advantages */}
          <div className="border-t pt-4">
            <h4 className="text-sm font-medium text-gray-900 mb-2">Exotel Advantages</h4>
            <div className="text-xs text-gray-500 space-y-1">
              <p>• ✅ No trial account limitations</p>
              <p>• ✅ Better rates for Indian numbers</p>
              <p>• ✅ No number verification required</p>
              <p>• ✅ International calling support</p>
              <p>• ✅ Advanced call analytics</p>
              <p>• From: {config.fromNumber}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}