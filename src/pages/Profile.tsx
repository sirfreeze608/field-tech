import React, { useState } from 'react';
import { useAuthStore } from '../stores/authStore';
import { 
  User, 
  Settings, 
  LogOut, 
  MapPin, 
  Phone, 
  Mail, 
  Award,
  Edit2,
  Camera,
  Shield,
  Smartphone,
  Trash2
} from 'lucide-react';

export const Profile: React.FC = () => {
  const { user, logout, updateUser } = useAuthStore();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleClockToggle = () => {
    if (user?.clockedIn) {
      // Clock out logic
      updateUser({ clockedIn: false });
    } else {
      // Clock in logic
      updateUser({ clockedIn: true });
    }
  };

  const handleDeleteAccount = () => {
    // Multi-step account deletion flow
    if (!showDeleteConfirm) {
      setShowDeleteConfirm(true);
    } else {
      // Final confirmation step
      // In real app, this would call an API to delete the account
      logout();
    }
  };

  return (
    <div className="p-4 space-y-6">
      {/* Profile Header */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center">
              <User size={32} className="text-gray-400" />
            </div>
            <button className="absolute bottom-0 right-0 bg-primary-600 text-white p-1 rounded-full">
              <Camera size={14} />
            </button>
          </div>
          <div className="flex-1">
            <h1 className="text-xl font-bold text-gray-900">{user?.name}</h1>
            <p className="text-gray-500 capitalize">{user?.role?.replace('_', ' ')}</p>
            <div className="flex items-center space-x-2 mt-2">
              <span className={`px-2 py-1 rounded text-xs font-medium ${
                user?.clockedIn 
                  ? 'bg-green-100 text-green-700' 
                  : 'bg-gray-100 text-gray-700'
              }`}>
                {user?.clockedIn ? 'Clocked In' : 'Clocked Out'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={handleClockToggle}
          className={`
            p-4 rounded-xl font-medium transition-colors
            touch-target no-select
            ${user?.clockedIn 
              ? 'bg-red-100 text-red-700 hover:bg-red-200' 
              : 'bg-green-100 text-green-700 hover:bg-green-200'
            }
          `}
        >
          <div className="flex flex-col items-center space-y-2">
            <Smartphone size={24} />
            <span className="text-sm">{user?.clockedIn ? 'Clock Out' : 'Clock In'}</span>
          </div>
        </button>
        
        <button className="bg-blue-100 text-blue-700 p-4 rounded-xl hover:bg-blue-200 touch-target no-select">
          <div className="flex flex-col items-center space-y-2">
            <Edit2 size={24} />
            <span className="text-sm">Edit Profile</span>
          </div>
        </button>
      </div>

      {/* Profile Information */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <h2 className="font-semibold text-gray-900 mb-4">Profile Information</h2>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Mail size={18} className="text-gray-400" />
              <div>
                <div className="text-sm text-gray-500">Email</div>
                <div className="font-medium text-gray-900">{user?.email}</div>
              </div>
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Phone size={18} className="text-gray-400" />
              <div>
                <div className="text-sm text-gray-500">Phone</div>
                <div className="font-medium text-gray-900">{user?.contact?.phone || 'Not set'}</div>
              </div>
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <MapPin size={18} className="text-gray-400" />
              <div>
                <div className="text-sm text-gray-500">Location</div>
                <div className="font-medium text-gray-900">
                  {user?.location ? `${user.location.latitude.toFixed(4)}, ${user.location.longitude.toFixed(4)}` : 'Not available'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Skills */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <h2 className="font-semibold text-gray-900 mb-4">Skills & Certifications</h2>
        
        <div className="flex flex-wrap gap-2">
          {user?.skills?.map((skill, index) => (
            <span
              key={index}
              className="bg-primary-100 text-primary-700 px-3 py-1 rounded-full text-sm font-medium"
            >
              {skill}
            </span>
          )) || (
            <p className="text-gray-500 text-sm">No skills added yet</p>
          )}
        </div>
        
        <button className="mt-3 text-primary-600 text-sm font-medium">
          + Add Skills
        </button>
      </div>

      {/* Settings */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <button className="w-full p-4 flex items-center justify-between hover:bg-gray-50 touch-target no-select">
          <div className="flex items-center space-x-3">
            <Settings size={18} className="text-gray-600" />
            <span className="font-medium text-gray-900">Settings</span>
          </div>
        </button>
        
        <button className="w-full p-4 flex items-center justify-between hover:bg-gray-50 border-t border-gray-100 touch-target no-select">
          <div className="flex items-center space-x-3">
            <Shield size={18} className="text-gray-600" />
            <span className="font-medium text-gray-900">Privacy & Security</span>
          </div>
        </button>
        
        <button className="w-full p-4 flex items-center justify-between hover:bg-gray-50 border-t border-gray-100 touch-target no-select">
          <div className="flex items-center space-x-3">
            <LogOut size={18} className="text-red-600" />
            <span className="font-medium text-red-600">Sign Out</span>
          </div>
        </button>
        
        <button 
          onClick={handleDeleteAccount}
          className="w-full p-4 flex items-center justify-between hover:bg-red-50 border-t border-gray-100 touch-target no-select"
        >
          <div className="flex items-center space-x-3">
            <Trash2 size={18} className="text-red-600" />
            <span className="font-medium text-red-600">
              {showDeleteConfirm ? 'Confirm Account Deletion' : 'Delete Account'}
            </span>
          </div>
        </button>
      </div>

      {/* Delete Account Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full">
            <h3 className="font-semibold text-gray-900 mb-2">Delete Account</h3>
            <p className="text-gray-600 text-sm mb-4">
              This action cannot be undone. All your data will be permanently deleted.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-gray-700 font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAccount}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg font-medium"
              >
                Delete Forever
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
