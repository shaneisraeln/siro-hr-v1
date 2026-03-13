'use client';

import { useState, useEffect } from 'react';
import { Zap, Database, Phone, CheckCircle, AlertTriangle, ExternalLink } from 'lucide-react';

export default function QuickSetup() {
  const [isLoading, setIsLoading] = useState(false);
  const [setupStatus, setSetupStatus] = useState({
    database: false,
    twilio: false,
    complete: false
  });
  const [results, setResults] = useState<any>(null);
  const [dbStatus, setDbStatus] = useState<any>(null);

  useEffect(() => {
    checkDatabaseStatus();
  }, []);

  const checkDatabaseStatus = async () => {
    try {
      const response = await fetch('/api/setup-check');
      const status = await response.json();
      setDbStatus(status);
      
      if (status.ready) {
        setSetupStatus(prev => ({ ...prev, database: true }));
      }
    } catch (error) {
      console.error('Failed to check database status:', error);
    }
  };

  const runQuickSetup = async () => {
    setIsLoading(true);
    setResults(null);
    
    try {
      console.log('🚀 Starting quick setup...');
      
      // Step 1: Check database status first
      await checkDatabaseStatus();
      
      if (!dbStatus?.ready) {
        throw new Error('Database is not ready. Please run the database schema SQL first.');
      }
      
      // Step 2: Initialize database with sample data
      console.log('📊 Setting up database...');
      const dbResponse = await fetch('/api/init-db', { method: 'POST' });
      const dbResult = await dbResponse.json();
      
      if (dbResult.success) {
        setSetupStatus(prev => ({ ...prev, database: true }));
        console.log('✅ Database setup complete');
      } else {
        throw new Error(`Database setup failed: ${dbResult.error}`);
      }
      
      // Step 3: Initialize Twilio
      console.log('📞 Setting up Twilio...');
      const twilioResponse = await fetch('/api/twilio/init', { method: 'POST' });
      const twilioResult = await twilioResponse.json();
      
      if (twilioResult.success) {
        setSetupStatus(prev => ({ ...prev, twilio: true }));
        console.log('✅ Twilio setup complete');
      } else {
        throw new Error(`Twilio setup failed: ${twilioResult.error}`);
      }
      
      // Mark as complete
      setSetupStatus(prev => ({ ...prev, complete: true }));
      setResults({
        database: dbResult,
        twilio: twilioResult
      });
      
      console.log('🎉 Quick setup completed successfully!');
      
      // Refresh the page after 2 seconds
      setTimeout(() => {
        window.location.reload();
      }, 2000);
      
    } catch (error) {
      console.error('❌ Quick setup failed:', error);
      alert(`Setup failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  // Show database setup instructions if not ready
  if (dbStatus && !dbStatus.ready) {
    return (
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <AlertTriangle className="w-6 h-6 text-orange-600 mr-3" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Database Setup Required</h3>
              <p className="text-sm text-gray-500">Please create the database tables first</p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
            <h4 className="font-medium text-orange-900 mb-2">Setup Instructions:</h4>
            <ol className="text-sm text-orange-800 space-y-2 list-decimal list-inside">
              <li>Go to your <a href="https://console.neon.tech/" target="_blank" rel="noopener noreferrer" className="text-orange-600 hover:text-orange-800 underline inline-flex items-center">Neon Console <ExternalLink className="w-3 h-3 ml-1" /></a></li>
              <li>Open the SQL Editor</li>
              <li>Copy and paste the entire contents of <code className="bg-orange-100 px-1 rounded">database-schema.sql</code></li>
              <li>Click "Run" to execute the SQL</li>
              <li>Come back here and refresh the page</li>
            </ol>
          </div>

          <div className="text-xs text-gray-600 space-y-1">
            <p><strong>Database Status:</strong></p>
            <p>• Connection: {dbStatus.database_connected ? '✅ Connected' : '❌ Failed'}</p>
            <p>• Tables: {dbStatus.tables_exist ? '✅ Created' : '❌ Missing'}</p>
            <p>• Sample Data: {dbStatus.sample_data ? '✅ Ready' : '❌ Missing'}</p>
            <p>• Users: {dbStatus.user_count || 0} employees</p>
          </div>

          <button
            onClick={checkDatabaseStatus}
            className="w-full btn-secondary"
          >
            <Database className="w-4 h-4 mr-2" />
            Check Database Status
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <Zap className="w-6 h-6 text-primary-600 mr-3" />
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Quick Setup</h3>
            <p className="text-sm text-gray-500">Initialize database and Twilio in one click</p>
          </div>
        </div>
      </div>

      {!setupStatus.complete ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
            <div className="flex items-center">
              <Database className="w-5 h-5 text-blue-600 mr-3" />
              <span className="font-medium text-gray-900">Database Setup</span>
            </div>
            {setupStatus.database ? (
              <CheckCircle className="w-5 h-5 text-green-600" />
            ) : (
              <div className="w-5 h-5 border-2 border-gray-300 rounded-full"></div>
            )}
          </div>

          <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
            <div className="flex items-center">
              <Phone className="w-5 h-5 text-purple-600 mr-3" />
              <span className="font-medium text-gray-900">Twilio Voice Agent</span>
            </div>
            {setupStatus.twilio ? (
              <CheckCircle className="w-5 h-5 text-green-600" />
            ) : (
              <div className="w-5 h-5 border-2 border-gray-300 rounded-full"></div>
            )}
          </div>

          <button
            onClick={runQuickSetup}
            disabled={isLoading}
            className="w-full btn-primary"
          >
            {isLoading ? (
              <div className="flex items-center justify-center">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                Setting up...
              </div>
            ) : (
              <>
                <Zap className="w-4 h-4 mr-2" />
                Run Quick Setup
              </>
            )}
          </button>

          <div className="text-xs text-gray-500 space-y-1">
            <p>This will:</p>
            <p>• Create 5 sample employees with phone numbers</p>
            <p>• Initialize Twilio voice agent with your credentials</p>
            <p>• Set up automatic procrastination monitoring</p>
            <p>• Add sample time tracking data</p>
          </div>
        </div>
      ) : (
        <div className="text-center py-6">
          <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
          <h4 className="text-lg font-semibold text-green-900 mb-2">Setup Complete!</h4>
          <p className="text-green-700 mb-4">
            Database and Twilio have been configured successfully.
          </p>
          {results && (
            <div className="text-sm text-gray-600 space-y-1">
              <p>✅ {results.database.users?.length || 0} employees ready</p>
              <p>✅ Twilio monitoring active</p>
              <p>✅ Voice agent configured</p>
            </div>
          )}
          <p className="text-sm text-gray-500 mt-4">
            Page will refresh automatically...
          </p>
        </div>
      )}
    </div>
  );
}