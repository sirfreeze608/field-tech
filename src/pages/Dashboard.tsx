import React from 'react';
import { useAuthStore } from '../stores/authStore';
import { Clock, Users, ClipboardList, AlertTriangle, Activity } from 'lucide-react';

interface DashboardStats {
  ticketsOpen: number;
  ticketsInProgress: number;
  ticketsOverdue: number;
  deploymentsActive: number;
  techniciansActive: number;
  averageResolutionTime: number;
  slaCompliance: number;
}

export const Dashboard: React.FC = () => {
  const { user, clockIn, clockOut } = useAuthStore();
  
  // Mock data - in real app this would come from API
  const stats: DashboardStats = {
    ticketsOpen: 12,
    ticketsInProgress: 8,
    ticketsOverdue: 2,
    deploymentsActive: 3,
    techniciansActive: 15,
    averageResolutionTime: 4.5,
    slaCompliance: 94,
  };

  const StatCard: React.FC<{
    title: string;
    value: string | number;
    icon: React.ReactNode;
    trend?: string;
    color?: string;
  }> = ({ title, value, icon, trend, color = 'blue' }) => (
    <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-2">
        <div className={`p-2 rounded-lg bg-${color}-100 text-${color}-600`}>
          {icon}
        </div>
        {trend && (
          <span className="text-xs text-green-600 font-medium">{trend}</span>
        )}
      </div>
      <div className="text-2xl font-bold text-gray-900">{value}</div>
      <div className="text-sm text-gray-500">{title}</div>
    </div>
  );

  return (
    <div className="p-4 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back, {user?.name}
          </h1>
          <p className="text-gray-500 text-sm">
            {user?.role === 'technician' ? 'Field Technician' : 
             user?.role === 'dispatcher' ? 'Dispatcher' :
             user?.role === 'manager' ? 'IT Manager' : 'Admin'}
          </p>
        </div>
        
        {/* Clock In/Out Button */}
        <button
          onClick={user?.clockedIn ? clockOut : clockIn}
          className={`
            px-4 py-2 rounded-lg font-medium transition-colors
            touch-target no-select
            ${user?.clockedIn 
              ? 'bg-red-100 text-red-700 hover:bg-red-200' 
              : 'bg-green-100 text-green-700 hover:bg-green-200'
            }
          `}
        >
          <div className="flex items-center space-x-2">
            <Clock size={16} />
            <span>{user?.clockedIn ? 'Clock Out' : 'Clock In'}</span>
          </div>
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        <StatCard
          title="Open Tickets"
          value={stats.ticketsOpen}
          icon={<ClipboardList size={20} />}
          trend="+2 today"
          color="blue"
        />
        <StatCard
          title="In Progress"
          value={stats.ticketsInProgress}
          icon={<Activity size={20} />}
          color="yellow"
        />
        <StatCard
          title="Overdue"
          value={stats.ticketsOverdue}
          icon={<AlertTriangle size={20} />}
          color="red"
        />
        <StatCard
          title="Active Techs"
          value={stats.techniciansActive}
          icon={<Users size={20} />}
          color="green"
        />
      </div>

      {/* My Work Section */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <h2 className="text-lg font-semibold text-gray-900 mb-3">My Work</h2>
        <div className="space-y-3">
          {/* Mock work items */}
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex-1">
              <div className="font-medium text-gray-900">Replace workstation in Building A</div>
              <div className="text-sm text-gray-500">High Priority • Assigned 2h ago</div>
            </div>
            <div className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-medium">
              High
            </div>
          </div>
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex-1">
              <div className="font-medium text-gray-900">Network upgrade - Floor 3</div>
              <div className="text-sm text-gray-500">Medium Priority • In Progress</div>
            </div>
            <div className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded text-xs font-medium">
              Medium
            </div>
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Performance</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="text-2xl font-bold text-gray-900">{stats.slaCompliance}%</div>
            <div className="text-sm text-gray-500">SLA Compliance</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-900">{stats.averageResolutionTime}h</div>
            <div className="text-sm text-gray-500">Avg Resolution</div>
          </div>
        </div>
      </div>
    </div>
  );
};
