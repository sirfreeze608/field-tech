import React from 'react';
import { MessageSquare, Users, Hash, Search } from 'lucide-react';

export const Chat: React.FC = () => {
  return (
    <div className="p-4">
      <h1 className="text-xl font-bold text-gray-900 mb-4">Messages</h1>
      
      {/* Search */}
      <div className="relative mb-4">
        <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search conversations..."
          className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </div>

      {/* Chat List */}
      <div className="space-y-2">
        {/* Ticket Chat */}
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-100 p-2 rounded-lg">
                <Hash size={16} className="text-blue-600" />
              </div>
              <div className="flex-1">
                <div className="font-semibold text-gray-900">#ticket-1234</div>
                <div className="text-sm text-gray-500">Replace workstation in Building A</div>
                <div className="text-xs text-gray-400 mt-1">John: "On my way now..."</div>
              </div>
            </div>
            <div className="text-xs text-gray-500">2m ago</div>
          </div>
        </div>

        {/* Site Chat */}
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-green-100 p-2 rounded-lg">
                <Users size={16} className="text-green-600" />
              </div>
              <div className="flex-1">
                <div className="font-semibold text-gray-900">Main Office</div>
                <div className="text-sm text-gray-500">Site-wide communication</div>
                <div className="text-xs text-gray-400 mt-1">Sarah: "Network upgrade complete"</div>
              </div>
            </div>
            <div className="text-xs text-gray-500">15m ago</div>
          </div>
        </div>

        {/* Direct Message */}
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-purple-100 p-2 rounded-lg">
                <MessageSquare size={16} className="text-purple-600" />
              </div>
              <div className="flex-1">
                <div className="font-semibold text-gray-900">Mike Johnson</div>
                <div className="text-sm text-gray-500">Dispatcher</div>
                <div className="text-xs text-gray-400 mt-1">"Can you help with the server issue?"</div>
              </div>
            </div>
            <div className="text-xs text-gray-500">1h ago</div>
          </div>
        </div>

        {/* Another Ticket Chat */}
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-100 p-2 rounded-lg">
                <Hash size={16} className="text-blue-600" />
              </div>
              <div className="flex-1">
                <div className="font-semibold text-gray-900">#ticket-1235</div>
                <div className="text-sm text-gray-500">Network upgrade - Floor 3</div>
                <div className="text-xs text-gray-400 mt-1">System: "Status updated to In Progress"</div>
              </div>
            </div>
            <div className="text-xs text-gray-500">2h ago</div>
          </div>
        </div>
      </div>

      {/* Empty state for when no chats */}
      {false && (
        <div className="text-center py-8">
          <div className="text-gray-400 mb-2">
            <MessageSquare size={48} className="mx-auto" />
          </div>
          <p className="text-gray-500">No conversations yet</p>
          <p className="text-sm text-gray-400">Start a conversation or join an existing one</p>
        </div>
      )}
    </div>
  );
};
