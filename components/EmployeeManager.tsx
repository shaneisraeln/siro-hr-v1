'use client';

import { useState } from 'react';
import { UserPlus, Save, X } from 'lucide-react';
import { addEmployee } from '@/lib/api';

interface EmployeeManagerProps {
  firmName: string;
  onEmployeeAdded: () => void;
}

export default function EmployeeManager({ firmName, onEmployeeAdded }: EmployeeManagerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phoneNumber: '',
    currentProject: '',
    isActive: false
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const employee = await addEmployee({
        name: formData.name,
        email: formData.email,
        firmName: firmName,
        phoneNumber: formData.phoneNumber || undefined,
        currentProject: formData.currentProject || undefined,
        isActive: formData.isActive,
        totalTimeToday: 0,
        completedTasks: 0,
        taskCount: 0
      });

      if (employee) {
        console.log('✅ Employee added successfully:', employee);
        setFormData({
          name: '',
          email: '',
          phoneNumber: '',
          currentProject: '',
          isActive: false
        });
        setIsOpen(false);
        onEmployeeAdded();
      } else {
        console.error('❌ Failed to add employee');
      }
    } catch (error) {
      console.error('❌ Error adding employee:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: '',
      email: '',
      phoneNumber: '',
      currentProject: '',
      isActive: false
    });
    setIsOpen(false);
  };

  if (!isOpen) {
    return (
      <div className="card">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <UserPlus className="w-5 h-5 text-primary-600 mr-3" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Add Employee</h3>
              <p className="text-sm text-gray-500">Add new employees to {firmName}</p>
            </div>
          </div>
          <button
            onClick={() => setIsOpen(true)}
            className="btn-primary"
          >
            <UserPlus className="w-4 h-4 mr-2" />
            Add Employee
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <UserPlus className="w-6 h-6 text-primary-600 mr-3" />
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Add New Employee</h3>
            <p className="text-sm text-gray-500">Add employee to {firmName}</p>
          </div>
        </div>
        <button
          onClick={handleCancel}
          className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="John Doe"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Address *
            </label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="john@company.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Phone Number
            </label>
            <input
              type="tel"
              value={formData.phoneNumber}
              onChange={(e) => setFormData(prev => ({ ...prev, phoneNumber: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="+1234567890"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Current Project
            </label>
            <input
              type="text"
              value={formData.currentProject}
              onChange={(e) => setFormData(prev => ({ ...prev, currentProject: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Website Redesign"
            />
          </div>
        </div>

        <div className="flex items-center">
          <input
            type="checkbox"
            id="isActive"
            checked={formData.isActive}
            onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
            className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
          />
          <label htmlFor="isActive" className="ml-2 text-sm text-gray-700">
            Currently active/working
          </label>
        </div>

        <div className="flex space-x-3 pt-4">
          <button
            type="submit"
            disabled={isLoading}
            className="btn-primary flex-1"
          >
            {isLoading ? (
              <div className="flex items-center justify-center">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                Adding...
              </div>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Add Employee
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleCancel}
            className="btn-secondary flex-1"
          >
            Cancel
          </button>
        </div>
      </form>

      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <h4 className="text-sm font-medium text-blue-900 mb-2">Employee Information</h4>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• Email must be unique across the system</li>
          <li>• Phone number is required for voice agent calls</li>
          <li>• Employee will appear immediately in the dashboard</li>
          <li>• Activity status can be updated later via mobile app</li>
        </ul>
      </div>
    </div>
  );
}