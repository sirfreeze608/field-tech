import type { 
  Ticket, 
  TicketStatus, 
  Priority, 
  TicketCategory, 
  WorkLog, 
  Attachment,
  PaginatedResponse,
  ApiResponse 
} from '../types';

export interface CreateTicketRequest {
  title: string;
  description: string;
  priority: Priority;
  category: TicketCategory;
  siteId: string;
  location?: {
    x: number;
    y: number;
    floorPlanId: string;
  };
  assignedTo?: string;
  tags?: string[];
  assets?: string[];
  slaDeadline?: Date;
}

export interface UpdateTicketRequest {
  title?: string;
  description?: string;
  priority?: Priority;
  status?: TicketStatus;
  category?: TicketCategory;
  assignedTo?: string;
  tags?: string[];
  assets?: string[];
  slaDeadline?: Date;
}

export interface TicketFilters {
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
  page?: number;
  pageSize?: number;
}

export class TicketService {
  private baseUrl = process.env.VITE_API_URL || 'http://localhost:3001/api';

  // Create a new ticket
  async createTicket(ticketData: CreateTicketRequest): Promise<Ticket> {
    const response = await fetch(`${this.baseUrl}/tickets`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${await this.getAuthToken()}`,
      },
      body: JSON.stringify({
        ...ticketData,
        createdAt: new Date(),
        updatedAt: new Date(),
        workLogs: [],
        assets: ticketData.assets || [],
        tags: ticketData.tags || [],
      }),
    });

    if (!response.ok) {
      throw new Error(`Failed to create ticket: ${response.statusText}`);
    }

    const result: ApiResponse<Ticket> = await response.json();
    return result.data;
  }

  // Get all tickets with filters
  async getTickets(filters: TicketFilters = {}): Promise<PaginatedResponse<Ticket>> {
    const params = new URLSearchParams();
    
    if (filters.status?.length) {
      params.append('status', filters.status.join(','));
    }
    if (filters.priority?.length) {
      params.append('priority', filters.priority.join(','));
    }
    if (filters.category?.length) {
      params.append('category', filters.category.join(','));
    }
    if (filters.assignedTo) {
      params.append('assignedTo', filters.assignedTo);
    }
    if (filters.site) {
      params.append('site', filters.site);
    }
    if (filters.search) {
      params.append('search', filters.search);
    }
    if (filters.dateRange) {
      params.append('startDate', filters.dateRange.start.toISOString());
      params.append('endDate', filters.dateRange.end.toISOString());
    }
    params.append('page', (filters.page || 1).toString());
    params.append('pageSize', (filters.pageSize || 20).toString());

    const response = await fetch(`${this.baseUrl}/tickets?${params}`, {
      headers: {
        'Authorization': `Bearer ${await this.getAuthToken()}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch tickets: ${response.statusText}`);
    }

    return await response.json();
  }

  // Get a single ticket by ID
  async getTicketById(id: string): Promise<Ticket> {
    const response = await fetch(`${this.baseUrl}/tickets/${id}`, {
      headers: {
        'Authorization': `Bearer ${await this.getAuthToken()}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch ticket: ${response.statusText}`);
    }

    const result: ApiResponse<Ticket> = await response.json();
    return result.data;
  }

  // Update a ticket
  async updateTicket(id: string, updates: UpdateTicketRequest): Promise<Ticket> {
    const response = await fetch(`${this.baseUrl}/tickets/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${await this.getAuthToken()}`,
      },
      body: JSON.stringify({
        ...updates,
        updatedAt: new Date(),
      }),
    });

    if (!response.ok) {
      throw new Error(`Failed to update ticket: ${response.statusText}`);
    }

    const result: ApiResponse<Ticket> = await response.json();
    return result.data;
  }

  // Delete a ticket
  async deleteTicket(id: string): Promise<void> {
    const response = await fetch(`${this.baseUrl}/tickets/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${await this.getAuthToken()}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to delete ticket: ${response.statusText}`);
    }
  }

  // Add work log to ticket
  async addWorkLog(ticketId: string, workLog: Omit<WorkLog, 'id' | 'timestamp'>): Promise<WorkLog> {
    const response = await fetch(`${this.baseUrl}/tickets/${ticketId}/work-logs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${await this.getAuthToken()}`,
      },
      body: JSON.stringify({
        ...workLog,
        timestamp: new Date(),
      }),
    });

    if (!response.ok) {
      throw new Error(`Failed to add work log: ${response.statusText}`);
    }

    const result: ApiResponse<WorkLog> = await response.json();
    return result.data;
  }

  // Upload attachment to ticket
  async uploadAttachment(ticketId: string, file: File): Promise<Attachment> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('ticketId', ticketId);

    const response = await fetch(`${this.baseUrl}/tickets/${ticketId}/attachments`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${await this.getAuthToken()}`,
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Failed to upload attachment: ${response.statusText}`);
    }

    const result: ApiResponse<Attachment> = await response.json();
    return result.data;
  }

  // Assign ticket to user
  async assignTicket(ticketId: string, userId: string): Promise<Ticket> {
    return this.updateTicket(ticketId, { assignedTo: userId });
  }

  // Update ticket status
  async updateTicketStatus(ticketId: string, status: TicketStatus): Promise<Ticket> {
    return this.updateTicket(ticketId, { status });
  }

  // Get ticket statistics
  async getTicketStats(): Promise<{
    total: number;
    open: number;
    inProgress: number;
    resolved: number;
    overdue: number;
    byPriority: Record<Priority, number>;
    byCategory: Record<TicketCategory, number>;
  }> {
    const response = await fetch(`${this.baseUrl}/tickets/stats`, {
      headers: {
        'Authorization': `Bearer ${await this.getAuthToken()}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch ticket stats: ${response.statusText}`);
    }

    return await response.json();
  }

  // Get my assigned tickets
  async getMyTickets(userId: string, filters: Omit<TicketFilters, 'assignedTo'> = {}): Promise<PaginatedResponse<Ticket>> {
    return this.getTickets({ ...filters, assignedTo: userId });
  }

  // Bulk operations
  async bulkUpdateTickets(ticketIds: string[], updates: UpdateTicketRequest): Promise<Ticket[]> {
    const response = await fetch(`${this.baseUrl}/tickets/bulk-update`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${await this.getAuthToken()}`,
      },
      body: JSON.stringify({
        ticketIds,
        updates: {
          ...updates,
          updatedAt: new Date(),
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`Failed to bulk update tickets: ${response.statusText}`);
    }

    const result: ApiResponse<Ticket[]> = await response.json();
    return result.data;
  }

  async bulkDeleteTickets(ticketIds: string[]): Promise<void> {
    const response = await fetch(`${this.baseUrl}/tickets/bulk-delete`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${await this.getAuthToken()}`,
      },
      body: JSON.stringify({ ticketIds }),
    });

    if (!response.ok) {
      throw new Error(`Failed to bulk delete tickets: ${response.statusText}`);
    }
  }

  // Search tickets
  async searchTickets(query: string, filters: Omit<TicketFilters, 'search'> = {}): Promise<PaginatedResponse<Ticket>> {
    return this.getTickets({ ...filters, search: query });
  }

  // Get tickets by site
  async getTicketsBySite(siteId: string, filters: Omit<TicketFilters, 'site'> = {}): Promise<PaginatedResponse<Ticket>> {
    return this.getTickets({ ...filters, site: siteId });
  }

  // Helper method to get auth token
  private async getAuthToken(): Promise<string> {
    // This would typically get the token from your auth service
    // For now, return a placeholder
    return localStorage.getItem('auth_token') || '';
  }
}

// Create singleton instance
export const ticketService = new TicketService();
