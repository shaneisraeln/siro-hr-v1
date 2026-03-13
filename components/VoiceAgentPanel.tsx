'use client';

import { useState, useEffect } from 'react';
import { Phone, PhoneCall, Settings, AlertTriangle, Clock } from 'lucide-react';
import { getVoiceAgent, initializeVoiceAgent } from '@/lib/voiceAgent';

interface VoiceAgentPanelProps {
  employees: any[];
}

export default function VoiceAgentPanel({ employees }: VoiceAgentPanelProps) {
  const [isConfigured, setIsConfigured] = useState(false);
  const [showConfig, setShowConfig] = useState(false);
  const [config, setConfig] = useState({
    accountSid: '',
    authToken: '',
    fromNumber: ''
  });
  const [distractionStats, setDistractionStats] = useState<any[]>([]);

  useEffect(() => {
    // Check if voice agent is already configured
    const savedConfig = localStorage.getItem('voiceAgentConfig');
    if (savedConfig) {
      const parsedConfig = JSON.parse(savedConfig);
      setConfig(parsedConfig);
      setIsConfigured(true);
      initializeVoiceAgent(parsedConfig);
    }
  }, []);

  useEffect(() => {
    // Update voice agent with employee activity
    const voiceAgent = getVoiceAgent();
    if (voiceAgent && employees.length > 0) {
      employees.forEach(emp => {
        voiceAgent.trackEmployeeActivity(
          emp.id,
          emp.status === 'working',
          Date.now() - (emp.status === 'working' ? 0 : 5 * 60 * 1000) // Mock last activity
        );
      });

      // Get distraction stats
      setDistractionStats(voiceAgent.getDistractionStats());
    }
  }, [employees]);

  const handleConfigSave = () => {
    if (config.accountSid && config.authToken && config.fromNumber) {
      localStorage.setItem('voiceAgentConfig', JSON.stringify(config));
      initializeVoiceAgent(config);
      setIsConfigured(true);
      setShowConfig(false);
    }
  };

  const formatDuration = (ms: number) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}m ${seconds}s`;
  };

  if (showConfig) {
    return (
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Voice Agent Configuration</h3>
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

          <div className="flex space-x-3 pt-4">
            <button
              onClick={handleConfigSave}
              className="btn-primary"
            >
              Save Configuration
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
            <h3 className="text-lg font-semibold text-gray-900">Voice Agent</h3>
            <p className="text-sm text-gray-500">Automated productivity reminders</p>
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
          <p className="text-gray-600 mb-4">Voice agent not configured</p>
          <button
            onClick={() => setShowConfig(true)}
            className="btn-primary"
          >
            Configure Twilio
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between p-3 bg-success-50 rounded-lg">
            <div className="flex items-center">
              <PhoneCall className="w-5 h-5 text-success-600 mr-2" />
              <span className="text-sm font-medium text-success-800">Voice Agent Active</span>
            </div>
            <span className="text-xs text-success-600">
              Monitoring {employees.length} employees 
              ({employees.filter(emp => emp.phoneNumber).length} with phone numbers)
            </span>
          </div>

          {distractionStats.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-3">Distracted Employees</h4>
              <div className="space-y-2">
                {distractionStats.map((stat) => {
                  const employee = employees.find(emp => emp.id === stat.employeeId);
                  return (
                    <div key={stat.employeeId} className="flex items-center justify-between p-3 bg-warning-50 rounded-lg">
                      <div className="flex items-center">
                        <AlertTriangle className="w-4 h-4 text-warning-600 mr-2" />
                        <span className="text-sm font-medium text-gray-900">
                          {employee?.name || 'Unknown Employee'}
                        </span>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center text-xs text-warning-600">
                          <Clock className="w-3 h-3 mr-1" />
                          {formatDuration(stat.distractedDuration)}
                        </div>
                        {stat.willCallSoon && (
                          <span className="text-xs text-red-600 font-medium">Call pending</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {distractionStats.length === 0 && (
            <div className="text-center py-4">
              <div className="w-8 h-8 bg-success-100 rounded-full flex items-center justify-center mx-auto mb-2">
                <span className="text-success-600 text-sm">✓</span>
              </div>
              <p className="text-sm text-gray-600">All employees are productive</p>
              {employees.filter(emp => !emp.phoneNumber).length > 0 && (
                <p className="text-xs text-warning-600 mt-1">
                  Note: {employees.filter(emp => !emp.phoneNumber).length} employees missing phone numbers
                </p>
              )}
            </div>
          )}

          <div className="border-t pt-4">
            <h4 className="text-sm font-medium text-gray-900 mb-2">Settings</h4>
            <div className="text-xs text-gray-500 space-y-1">
              <p>• Calls after 5 minutes of inactivity</p>
              <p>• 30-minute cooldown between calls</p>
              <p>• Automatic distraction detection</p>
              <p>• Requires employee phone numbers to be set</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}