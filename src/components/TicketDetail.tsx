import React, { useState } from 'react';
import { 
  ArrowLeft, 
  Edit, 
  Trash2, 
  MessageSquare, 
  Paperclip, 
  Camera,
  Clock,
  User,
  MapPin,
  AlertCircle,
  CheckCircle,
  Play,
  Pause
} from 'lucide-react';
import type { Ticket, WorkLog, TicketStatus } from '../types';
import { useAuthStore } from '../stores/authStore';
import { TicketForm } from './TicketForm';

interface TicketDetailProps {
  ticket: Ticket;
  onBack: () => void;
  onEdit: (ticket: Ticket) => void;
  onDelete: (ticketId: string) => void;
  onUpdateStatus: (ticketId: string, status: TicketStatus) => void;
  onAddWorkLog: (ticketId: string, message: string, type: 'comment' | 'status_change' | 'photo') => void;
}

const statusColors: Record<TicketStatus, string> = {
  open: 'bg-blue-100 text-blue-700',
  in_progress: 'bg-yellow-100 text-yellow-700',
  resolved: 'bg-green-100 text-green-700',
  closed: 'bg-gray-100 text-gray-700',
  escalated: 'bg-red-100 text-red-700',
};

const statusIcons: Record<TicketStatus, React.ReactNode> = {
  open: <AlertCircle size={16} />,
  in_progress: <Clock size={16} />,
  resolved: <CheckCircle size={16} />,
  closed: <CheckCircle size={16} />,
  escalated: <AlertCircle size={16} />,
};

const statusFlow: TicketStatus[] = ['open', 'in_progress', 'resolved', 'closed'];

export const TicketDetail: React.FC<TicketDetailProps> = ({
  ticket,
  onBack,
  onEdit,
  onDelete,
  onUpdateStatus,
  onAddWorkLog,
}) => {
  const { user } = useAuthStore();
  const [showEditForm, setShowEditForm] = useState(false);
  const [workLogMessage, setWorkLogMessage] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  const canEdit = user?.role === 'admin' || user?.role === 'manager' || user?.role === 'dispatcher';
  const canDelete = user?.role === 'admin' || user?.role === 'manager';
  const canUpdateStatus = user?.role === 'admin' || user?.role === 'manager' || user?.role === 'dispatcher' || ticket.assignedTo === user?.id;

  const handleStatusChange = (newStatus: TicketStatus) => {
    onUpdateStatus(ticket.id, newStatus);
    onAddWorkLog(ticket.id, `Status changed from ${ticket.status} to ${newStatus}`, 'status_change');
  };

  const handleAddWorkLog = () => {
    if (!workLogMessage.trim()) return;
    
    onAddWorkLog(ticket.id, workLogMessage, 'comment');
    setWorkLogMessage('');
    setSelectedFiles([]);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setSelectedFiles(prev => [...prev, ...files]);
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const getNextStatus = () => {
    const currentIndex = statusFlow.indexOf(ticket.status);
    return currentIndex < statusFlow.length - 1 ? statusFlow[currentIndex + 1] : null;
  };

  const getPreviousStatus = () => {
    const currentIndex = statusFlow.indexOf(ticket.status);
    return currentIndex > 0 ? statusFlow[currentIndex - 1] : null;
  };

  if (showEditForm) {
    return (
      <TicketForm
        ticket={ticket}
        sites={[]} // This would be passed from parent
        assets={[]} // This would be passed from parent
        onSubmit={(data) => {
          onEdit({ ...ticket, ...data });
          setShowEditForm(false);
        }}
        onCancel={() => setShowEditForm(false)}
      />
    );
  }

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-4">
        <div className="flex items-center justify-between mb-3">
          <button
            onClick={onBack}
            className="p-2 hover:bg-gray-100 rounded-lg touch-target"
          >
            <ArrowLeft size={20} className="text-gray-600" />
          </button>
          <div className="flex items-center space-x-2">
            {canEdit && (
              <button
                onClick={() => setShowEditForm(true)}
                className="p-2 hover:bg-gray-100 rounded-lg touch-target"
              >
                <Edit size={16} className="text-gray-600" />
              </button>
            )}
            {canDelete && (
              <button
                onClick={() => onDelete(ticket.id)}
                className="p-2 hover:bg-red-50 rounded-lg touch-target"
              >
                <Trash2 size={16} className="text-red-600" />
              </button>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-xl font-bold text-gray-900">{ticket.title}</h1>
          <div className="flex items-center space-x-3">
            <span className={`px-2 py-1 rounded text-xs font-medium ${statusColors[ticket.status]}`}>
              {ticket.status.replace('_', ' ')}
            </span>
            <span className="text-sm text-gray-500">
              #{ticket.id}
            </span>
            <span className="text-sm text-gray-500">
              Created {ticket.createdAt.toLocaleDateString()}
            </span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Ticket Info */}
        <div className="bg-white m-4 rounded-lg p-4 space-y-4">
          <div>
            <h2 className="font-semibold text-gray-900 mb-2">Description</h2>
            <p className="text-gray-700">{ticket.description}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Priority</h3>
              <span className={`px-2 py-1 rounded text-xs font-medium ${
                ticket.priority === 'critical' ? 'bg-red-100 text-red-700' :
                ticket.priority === 'high' ? 'bg-orange-100 text-orange-700' :
                ticket.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                'bg-green-100 text-green-700'
              }`}>
                {ticket.priority.toUpperCase()}
              </span>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Category</h3>
              <span className="text-sm text-gray-900 capitalize">{ticket.category}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Site</h3>
              <div className="flex items-center space-x-1">
                <MapPin size={14} className="text-gray-400" />
                <span className="text-sm text-gray-900">{ticket.site.name}</span>
              </div>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Assigned To</h3>
              <div className="flex items-center space-x-1">
                <User size={14} className="text-gray-400" />
                <span className="text-sm text-gray-900">
                  {ticket.assignedTo ? 'Assigned User' : 'Unassigned'}
                </span>
              </div>
            </div>
          </div>

          {ticket.slaDeadline && (
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">SLA Deadline</h3>
              <span className="text-sm text-gray-900">
                {new Date(ticket.slaDeadline).toLocaleDateString()}
              </span>
            </div>
          )}

          {ticket.tags.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Tags</h3>
              <div className="flex flex-wrap gap-2">
                {ticket.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {ticket.assets.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Related Assets</h3>
              <div className="space-y-1">
                {ticket.assets.map((asset) => (
                  <div key={asset.id} className="text-sm text-gray-900">
                    • {asset.name} ({asset.type})
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Status Actions */}
        {canUpdateStatus && (
          <div className="bg-white mx-4 mb-4 rounded-lg p-4">
            <h3 className="font-semibold text-gray-900 mb-3">Update Status</h3>
            <div className="flex space-x-2">
              {getPreviousStatus() && (
                <button
                  onClick={() => handleStatusChange(getPreviousStatus()!)}
                  className="flex items-center space-x-1 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 touch-target"
                >
                  <Pause size={16} />
                  <span className="text-sm">Previous</span>
                </button>
              )}
              {getNextStatus() && (
                <button
                  onClick={() => handleStatusChange(getNextStatus()!)}
                  className="flex items-center space-x-1 px-3 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 touch-target"
                >
                  <Play size={16} />
                  <span className="text-sm">
                    {getNextStatus() === 'in_progress' ? 'Start Work' : 
                     getNextStatus() === 'resolved' ? 'Mark Resolved' :
                     getNextStatus() === 'closed' ? 'Close Ticket' : 'Next'}
                  </span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Work Logs */}
        <div className="bg-white mx-4 mb-4 rounded-lg p-4">
          <h3 className="font-semibold text-gray-900 mb-3">Activity Log</h3>
          
          <div className="space-y-3 mb-4">
            {ticket.workLogs.map((log) => (
              <div key={log.id} className="flex space-x-3">
                <div className="flex-shrink-0 w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                  {log.type === 'photo' ? (
                    <Camera size={16} className="text-gray-600" />
                  ) : (
                    <MessageSquare size={16} className="text-gray-600" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="text-sm font-medium text-gray-900">User {log.userId}</span>
                    <span className="text-xs text-gray-500">
                      {log.timestamp.toLocaleString()}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700">{log.message}</p>
                  {log.attachments.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {log.attachments.map((attachment) => (
                        <div key={attachment.id} className="flex items-center space-x-1 text-xs text-gray-500">
                          <Paperclip size={12} />
                          <span>{attachment.filename}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Add Work Log */}
          <div className="border-t border-gray-200 pt-4">
            <h4 className="text-sm font-medium text-gray-900 mb-2">Add Update</h4>
            <div className="space-y-3">
              <textarea
                value={workLogMessage}
                onChange={(e) => setWorkLogMessage(e.target.value)}
                placeholder="Add a comment or update..."
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              
              <div className="flex items-center space-x-2">
                <input
                  type="file"
                  multiple
                  accept="image/*,.pdf,.doc,.docx"
                  onChange={handleFileChange}
                  className="hidden"
                  id="worklog-files"
                />
                <label
                  htmlFor="worklog-files"
                  className="flex items-center space-x-1 px-3 py-2 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 touch-target"
                >
                  <Paperclip size={16} className="text-gray-500" />
                  <span className="text-sm">Attach Files</span>
                </label>
                
                <button
                  onClick={handleAddWorkLog}
                  disabled={!workLogMessage.trim()}
                  className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed touch-target"
                >
                  Add Update
                </button>
              </div>

              {selectedFiles.length > 0 && (
                <div className="space-y-1">
                  {selectedFiles.map((file, index) => (
                    <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                      <span className="text-sm text-gray-700 truncate">{file.name}</span>
                      <button
                        onClick={() => removeFile(index)}
                        className="text-red-500 hover:text-red-700"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
