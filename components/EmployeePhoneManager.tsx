'use client';

import { useState } from 'react';
import { Phone, Edit2, Save, X, Plus } from 'lucide-react';

interface EmployeePhoneManagerProps {
  employees: any[];
  onUpdatePhone: (employeeId: string, phoneNumber: string) => void;
}

export default function EmployeePhoneManager({ employees, onUpdatePhone }: EmployeePhoneManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [showManager, setShowManager] = useState(false);

  const handleStartEdit = (employee: any) => {
    setEditingId(employee.id);
    setPhoneNumber(employee.phoneNumber || '');
  };

  const handleSave = (employeeId: string) => {
    onUpdatePhone(employeeId, phoneNumber);
    setEditingId(null);
    setPhoneNumber('');
  };

  const handleCancel = () => {
    setEditingId(null);
    setPhoneNumber('');
  };

  const formatPhoneNumber = (phone: string) => {
    if (!phone) return 'Not set';
    // Format as (XXX) XXX-XXXX if it's a 10-digit US number
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 10) {
      return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
    }
    return phone;
  };

  if (!showManager) {
    return (
      <div className="card">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Phone className="w-5 h-5 text-primary-600 mr-3" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Phone Numbers</h3>
              <p className="text-sm text-gray-500">
                {employees.filter(emp => emp.phoneNumber).length} of {employees.length} employees have phone numbers
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowManager(true)}
            className="btn-primary"
          >
            <Plus className="w-4 h-4 mr-2" />
            Manage Numbers
          </button>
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
            <h3 className="text-lg font-semibold text-gray-900">Employee Phone Numbers</h3>
            <p className="text-sm text-gray-500">Manage phone numbers for voice agent calls</p>
          </div>
        </div>
        <button
          onClick={() => setShowManager(false)}
          className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-3">
        {employees.map((employee) => (
          <div key={employee.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center mr-3">
                <span className="text-sm font-medium text-primary-600">
                  {employee.name.split(' ').map((n: string) => n[0]).join('')}
                </span>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">{employee.name}</h4>
                <p className="text-sm text-gray-500">{employee.email}</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              {editingId === employee.id ? (
                <div className="flex items-center space-x-2">
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="+1234567890"
                    className="w-40 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
                  />
                  <button
                    onClick={() => handleSave(employee.id)}
                    className="p-2 text-success-600 hover:bg-success-50 rounded-lg"
                  >
                    <Save className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleCancel}
                    className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center space-x-3">
                  <span className="text-sm text-gray-900 min-w-[120px] text-right">
                    {formatPhoneNumber(employee.phoneNumber)}
                  </span>
                  <button
                    onClick={() => handleStartEdit(employee)}
                    className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <h4 className="text-sm font-medium text-blue-900 mb-2">Phone Number Format</h4>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• Use international format: +1234567890</li>
          <li>• US numbers: +1 followed by 10 digits</li>
          <li>• Required for voice agent functionality</li>
          <li>• Numbers are stored securely and used only for productivity calls</li>
        </ul>
      </div>
    </div>
  );
}