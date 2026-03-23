import { create } from 'zustand';
import type { Ticket, TicketStatus, Priority, TicketCategory } from '../types';

interface TicketState {
  tickets: Ticket[];
  selectedTicket: Ticket | null;
  filters: TicketFilters;
  isLoading: boolean;
  
  setTickets: (tickets: Ticket[]) => void;
  addTicket: (ticket: Ticket) => void;
  updateTicket: (id: string, updates: Partial<Ticket>) => void;
  deleteTicket: (id: string) => void;
  setSelectedTicket: (ticket: Ticket | null) => void;
  setFilters: (filters: Partial<TicketFilters>) => void;
  clearFilters: () => void;
  
  getTicketsByStatus: (status: TicketStatus) => Ticket[];
  getTicketsByPriority: (priority: Priority) => Ticket[];
  getTicketsByCategory: (category: TicketCategory) => Ticket[];
  getMyTickets: (userId: string) => Ticket[];
}

interface TicketFilters {
  status?: TicketStatus[];
  priority?: Priority[];
  category?: TicketCategory[];
  assignedTo?: string;
  site?: string;
  dateRange?: {
    start: Date;
    end: Date;
  };
  search?: string;
}

const defaultFilters: TicketFilters = {};

export const useTicketStore = create<TicketState>((set, get) => ({
  tickets: [],
  selectedTicket: null,
  filters: defaultFilters,
  isLoading: false,

  setTickets: (tickets) => set({ tickets }),

  addTicket: (ticket) => {
    const { tickets } = get();
    set({ tickets: [...tickets, ticket] });
  },

  updateTicket: (id, updates) => {
    const { tickets } = get();
    const updatedTickets = tickets.map(ticket =>
      ticket.id === id ? { ...ticket, ...updates, updatedAt: new Date() } : ticket
    );
    set({ tickets: updatedTickets });
  },

  deleteTicket: (id) => {
    const { tickets } = get();
    const filteredTickets = tickets.filter(ticket => ticket.id !== id);
    set({ tickets: filteredTickets });
  },

  setSelectedTicket: (ticket) => set({ selectedTicket: ticket }),

  setFilters: (filters) => {
    const { filters: currentFilters } = get();
    set({ filters: { ...currentFilters, ...filters } });
  },

  clearFilters: () => set({ filters: defaultFilters }),

  getTicketsByStatus: (status) => {
    const { tickets } = get();
    return tickets.filter(ticket => ticket.status === status);
  },

  getTicketsByPriority: (priority) => {
    const { tickets } = get();
    return tickets.filter(ticket => ticket.priority === priority);
  },

  getTicketsByCategory: (category) => {
    const { tickets } = get();
    return tickets.filter(ticket => ticket.category === category);
  },

  getMyTickets: (userId) => {
    const { tickets } = get();
    return tickets.filter(ticket => ticket.assignedTo === userId);
  },
}));
