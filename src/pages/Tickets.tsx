import React, { useState, useEffect } from 'react';
import { useTicketStore } from '../stores/ticketStore';
import { useAuthStore } from '../stores/authStore';
import { TicketForm } from '../components/TicketForm';
import { TicketDetail } from '../components/TicketDetail';
import { ticketService } from '../services/ticketService';
import type { Ticket, TicketStatus, Priority, TicketCategory } from '../types';
import { 
  Plus, 
  Filter, 
  Search, 
  AlertCircle, 
  Clock, 
  CheckCircle, 
  ArrowRight,
  Calendar,
  MapPin,
  Clipboard,
  Trash2,
  Edit
} from 'lucide-react';

export const Tickets: React.FC = () => {
  const { user } = useAuthStore();
  const { tickets, setTickets, updateTicket, deleteTicket } = useTicketStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [editingTicket, setEditingTicket] = useState<Ticket | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [filters, setFilters] = useState({
    status: [] as TicketStatus[],
    priority: [] as Priority[],
    category: [] as TicketCategory[],
    assignedTo: '',
  });

  // Load tickets on component mount
  useEffect(() => {
    loadTickets();
  }, []);

  const loadTickets = async () => {
    setIsLoading(true);
    try {
      const response = await ticketService.getTickets();
      setTickets(response.items);
    } catch (error) {
      console.error('Failed to load tickets:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateTicket = async (data: any) => {
    setIsLoading(true);
    try {
      const newTicket = await ticketService.createTicket(data);
      setTickets((prev: Ticket[]) => [...prev, newTicket]);
      setShowCreateForm(false);
    } catch (error) {
      console.error('Failed to create ticket:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditTicket = async (data: any) => {
    if (!editingTicket) return;
    
    setIsLoading(true);
    try {
      const updatedTicket = await ticketService.updateTicket(editingTicket.id, data);
      updateTicket(editingTicket.id, updatedTicket);
      setEditingTicket(null);
    } catch (error) {
      console.error('Failed to update ticket:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteTicket = async (ticketId: string) => {
    if (!confirm('Are you sure you want to delete this ticket?')) return;
    
    setIsLoading(true);
    try {
      await ticketService.deleteTicket(ticketId);
      deleteTicket(ticketId);
    } catch (error) {
      console.error('Failed to delete ticket:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateTicketStatus = async (ticketId: string, status: TicketStatus) => {
    setIsLoading(true);
    try {
      const updatedTicket = await ticketService.updateTicketStatus(ticketId, status);
      updateTicket(ticketId, updatedTicket);
    } catch (error) {
      console.error('Failed to update ticket status:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddWorkLog = async (ticketId: string, message: string, type: 'comment' | 'status_change' | 'photo') => {
    setIsLoading(true);
    try {
      await ticketService.addWorkLog(ticketId, {
        ticketId,
        userId: user?.id || '',
        message,
        type,
        attachments: [],
      });
      // Reload tickets to get updated work logs
      await loadTickets();
    } catch (error) {
      console.error('Failed to add work log:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Filter tickets based on search and filters
  const filteredTickets = tickets.filter(ticket => {
    const matchesSearch = !searchQuery || 
      ticket.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesStatus = filters.status.length === 0 || filters.status.includes(ticket.status);
    const matchesPriority = filters.priority.length === 0 || filters.priority.includes(ticket.priority);
    const matchesCategory = filters.category.length === 0 || filters.category.includes(ticket.category);
    const matchesAssignedTo = !filters.assignedTo || ticket.assignedTo === filters.assignedTo;

    return matchesSearch && matchesStatus && matchesPriority && matchesCategory && matchesAssignedTo;
  });

  const getStatusIcon = (status: TicketStatus) => {
    switch (status) {
      case 'open':
        return <AlertCircle size={16} className="text-blue-600" />;
      case 'in_progress':
        return <Clock size={16} className="text-yellow-600" />;
      case 'resolved':
        return <CheckCircle size={16} className="text-green-600" />;
      case 'closed':
        return <CheckCircle size={16} className="text-gray-600" />;
      case 'escalated':
        return <AlertCircle size={16} className="text-red-600" />;
      default:
        return <AlertCircle size={16} className="text-gray-600" />;
    }
  };

  const getPriorityColor = (priority: Priority) => {
    switch (priority) {
      case 'critical':
        return 'bg-red-100 text-red-700';
      case 'high':
        return 'bg-orange-100 text-orange-700';
      case 'medium':
        return 'bg-yellow-100 text-yellow-700';
      case 'low':
        return 'bg-green-100 text-green-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const canEditTicket = (ticket: Ticket) => {
    return user?.role === 'admin' || user?.role === 'manager' || user?.role === 'dispatcher';
  };

  const canDeleteTicket = (ticket: Ticket) => {
    return user?.role === 'admin' || user?.role === 'manager';
  };

  // Mock sites and assets for the form
  const mockSites = [
    { id: 'site-1', name: 'Main Office', address: '123 Main St', floorPlans: [], coordinates: { lat: 40.7128, lng: -74.0060 } },
    { id: 'site-2', name: 'Branch Office', address: '456 Oak Ave', floorPlans: [], coordinates: { lat: 40.7580, lng: -73.9855 } },
  ];

  const mockAssets = [
    {
      id: 'asset-1',
      name: 'Workstation-001',
      type: 'workstation' as const,
      location: { x: 0, y: 0, floorPlanId: 'floor-1' },
      status: 'active' as const,
      serialNumber: 'WS001-ABC123',
      ipAddress: '192.168.1.101',
    },
  ];

  if (selectedTicket) {
    return (
      <TicketDetail
        ticket={selectedTicket}
        onBack={() => setSelectedTicket(null)}
        onEdit={(ticket) => {
          setEditingTicket(ticket);
          setSelectedTicket(null);
        }}
        onDelete={handleDeleteTicket}
        onUpdateStatus={handleUpdateTicketStatus}
        onAddWorkLog={handleAddWorkLog}
      />
    );
  }

  if (showCreateForm) {
    return (
      <TicketForm
        sites={mockSites}
        assets={mockAssets}
        onSubmit={handleCreateTicket}
        onCancel={() => setShowCreateForm(false)}
        isLoading={isLoading}
      />
    );
  }

  if (editingTicket) {
    return (
      <TicketForm
        ticket={editingTicket}
        sites={mockSites}
        assets={mockAssets}
        onSubmit={handleEditTicket}
        onCancel={() => setEditingTicket(null)}
        isLoading={isLoading}
      />
    );
  }

  return (
    <div className="p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold text-gray-900">Tickets</h1>
        <button 
          onClick={() => setShowCreateForm(true)}
          className="btn-primary touch-target no-select"
        >
          <Plus size={16} />
          <span>New</span>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="space-y-3 mb-4">
        <div className="relative">
          <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search tickets..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2 px-3 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 touch-target no-select"
          >
            <Filter size={16} />
            <span className="text-sm">Filters</span>
            {(filters.status.length > 0 || filters.priority.length > 0 || filters.category.length > 0) && (
              <span className="bg-primary-600 text-white text-xs px-2 py-1 rounded-full">
                {filters.status.length + filters.priority.length + filters.category.length}
              </span>
            )}
          </button>
        </div>

        {showFilters && (
          <div className="bg-white rounded-lg p-3 border border-gray-200 space-y-3">
            <div>
              <label className="text-xs font-medium text-gray-700 block mb-1">Status</label>
              <div className="flex flex-wrap gap-2">
                {['open', 'in_progress', 'resolved', 'closed', 'escalated'].map((status) => (
                  <button
                    key={status}
                    onClick={() => {
                      setFilters(prev => ({
                        ...prev,
                        status: prev.status.includes(status as TicketStatus)
                          ? prev.status.filter(s => s !== status)
                          : [...prev.status, status as TicketStatus]
                      }));
                    }}
                    className={`px-2 py-1 text-xs border rounded touch-target ${
                      filters.status.includes(status as TicketStatus)
                        ? 'bg-primary-100 border-primary-300 text-primary-700'
                        : 'border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    {status.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-700 block mb-1">Priority</label>
              <div className="flex flex-wrap gap-2">
                {['critical', 'high', 'medium', 'low'].map((priority) => (
                  <button
                    key={priority}
                    onClick={() => {
                      setFilters(prev => ({
                        ...prev,
                        priority: prev.priority.includes(priority as Priority)
                          ? prev.priority.filter(p => p !== priority)
                          : [...prev.priority, priority as Priority]
                      }));
                    }}
                    className={`px-2 py-1 text-xs border rounded touch-target ${
                      filters.priority.includes(priority as Priority)
                        ? 'bg-primary-100 border-primary-300 text-primary-700'
                        : 'border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    {priority}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-700 block mb-1">Category</label>
              <div className="flex flex-wrap gap-2">
                {['hardware', 'software', 'move', 'network', 'security'].map((category) => (
                  <button
                    key={category}
                    onClick={() => {
                      setFilters(prev => ({
                        ...prev,
                        category: prev.category.includes(category as TicketCategory)
                          ? prev.category.filter(c => c !== category)
                          : [...prev.category, category as TicketCategory]
                      }));
                    }}
                    className={`px-2 py-1 text-xs border rounded touch-target ${
                      filters.category.includes(category as TicketCategory)
                        ? 'bg-primary-100 border-primary-300 text-primary-700'
                        : 'border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Ticket List */}
      <div className="space-y-2">
        {isLoading ? (
          <div className="text-center py-8">
            <div className="text-gray-400">Loading tickets...</div>
          </div>
        ) : filteredTickets.length > 0 ? (
          filteredTickets.map((ticket) => (
            <div key={ticket.id} className="bg-white rounded-lg shadow-sm border border-gray-100">
              <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 text-sm">{ticket.title}</h3>
                    <p className="text-xs text-gray-500 mt-1 line-clamp-2">{ticket.description}</p>
                  </div>
                  <div className="flex flex-col items-end space-y-1 ml-3">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(ticket.priority)}`}>
                      {ticket.priority.toUpperCase()}
                    </span>
                    <div className="flex items-center space-x-1">
                      {getStatusIcon(ticket.status)}
                      <span className="text-xs text-gray-600">{ticket.status.replace('_', ' ')}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center space-x-3 text-xs text-gray-500">
                    <div className="flex items-center space-x-1">
                      <MapPin size={12} />
                      <span>{ticket.site.name}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Calendar size={12} />
                      <span>{ticket.createdAt.toLocaleDateString()}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setSelectedTicket(ticket)}
                      className="text-primary-600 hover:text-primary-700 touch-target"
                    >
                      <ArrowRight size={16} />
                    </button>
                    
                    {canEditTicket(ticket) && (
                      <button
                        onClick={() => setEditingTicket(ticket)}
                        className="text-gray-400 hover:text-gray-600 touch-target"
                      >
                        <Edit size={16} />
                      </button>
                    )}
                    
                    {canDeleteTicket(ticket) && (
                      <button
                        onClick={() => handleDeleteTicket(ticket.id)}
                        className="text-red-400 hover:text-red-600 touch-target"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-8">
            <div className="text-gray-400 mb-2">
              <Clipboard size={48} className="mx-auto" />
            </div>
            <p className="text-gray-500">No tickets found</p>
            <button
              onClick={() => setShowCreateForm(true)}
              className="mt-3 text-primary-600 text-sm font-medium"
            >
              Create your first ticket
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
