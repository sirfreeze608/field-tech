import { io, Socket } from 'socket.io-client';
import { useState, useEffect, useCallback } from 'react';
import type { Message, Ticket, User } from '../types';

export interface SocketEvents {
  // Connection events
  connect: () => void;
  disconnect: () => void;
  error: (error: Error) => void;
  
  // Authentication
  authenticate: (token: string) => void;
  authenticated: (user: User) => void;
  authentication_error: (error: string) => void;
  
  // Chat events
  join_chat: (chatId: string) => void;
  leave_chat: (chatId: string) => void;
  send_message: (message: Omit<Message, 'id' | 'timestamp'>) => void;
  message_received: (message: Message) => void;
  message_updated: (message: Message) => void;
  message_deleted: (messageId: string) => void;
  
  // Ticket events
  ticket_created: (ticket: Ticket) => void;
  ticket_updated: (ticket: Ticket) => void;
  ticket_assigned: (ticket: Ticket, assignedTo: string) => void;
  ticket_status_changed: (ticket: Ticket, oldStatus: string, newStatus: string) => void;
  
  // Location events
  location_update: (location: { userId: string; latitude: number; longitude: number; accuracy: number }) => void;
  workforce_location_update: (locations: Array<{ userId: string; latitude: number; longitude: number; name: string }>) => void;
  
  // Notification events
  notification: (notification: any) => void;
  deployment_update: (deployment: any) => void;
}

export class SocketService {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;

  connect(token?: string): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.socket?.connected) {
        resolve();
        return;
      }

      const socketUrl = process.env.VITE_SOCKET_URL || 'http://localhost:3001';
      
      this.socket = io(socketUrl, {
        auth: token ? { token } : undefined,
        transports: ['websocket', 'polling'],
        timeout: 10000,
        reconnection: true,
        reconnectionAttempts: this.maxReconnectAttempts,
        reconnectionDelay: this.reconnectDelay,
      });

      this.socket.on('connect', () => {
        console.log('Connected to Socket.io server');
        this.reconnectAttempts = 0;
        resolve();
      });

      this.socket.on('disconnect', (reason) => {
        console.log('Disconnected from Socket.io server:', reason);
        if (reason === 'io server disconnect') {
          // Server disconnected us, don't reconnect automatically
          this.socket?.disconnect();
        }
      });

      this.socket.on('connect_error', (error) => {
        console.error('Socket.io connection error:', error);
        this.reconnectAttempts++;
        
        if (this.reconnectAttempts >= this.maxReconnectAttempts) {
          reject(error);
        }
      });

      this.socket.on('error', (error) => {
        console.error('Socket.io error:', error);
        reject(error);
      });
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  // Authentication
  authenticate(token: string): void {
    if (this.socket?.connected) {
      this.socket.emit('authenticate', token);
    }
  }

  // Chat methods
  joinChat(chatId: string): void {
    if (this.socket?.connected) {
      this.socket.emit('join_chat', chatId);
    }
  }

  leaveChat(chatId: string): void {
    if (this.socket?.connected) {
      this.socket.emit('leave_chat', chatId);
    }
  }

  sendMessage(message: Omit<Message, 'id' | 'timestamp'>): void {
    if (this.socket?.connected) {
      this.socket.emit('send_message', message);
    }
  }

  // Location methods
  sendLocationUpdate(latitude: number, longitude: number, accuracy: number): void {
    if (this.socket?.connected) {
      this.socket.emit('location_update', { latitude, longitude, accuracy });
    }
  }

  requestWorkforceLocations(): void {
    if (this.socket?.connected) {
      this.socket.emit('request_workforce_locations');
    }
  }

  // Event listeners
  onMessageReceived(callback: (message: Message) => void): () => void {
    if (!this.socket) return () => {};
    
    this.socket.on('message_received', callback);
    return () => this.socket?.off('message_received', callback);
  }

  onTicketUpdated(callback: (ticket: Ticket) => void): () => void {
    if (!this.socket) return () => {};
    
    this.socket.on('ticket_updated', callback);
    return () => this.socket?.off('ticket_updated', callback);
  }

  onTicketAssigned(callback: (ticket: Ticket, assignedTo: string) => void): () => void {
    if (!this.socket) return () => {};
    
    this.socket.on('ticket_assigned', callback);
    return () => this.socket?.off('ticket_assigned', callback);
  }

  onWorkforceLocationUpdate(callback: (locations: Array<{ userId: string; latitude: number; longitude: number; name: string }>) => void): () => void {
    if (!this.socket) return () => {};
    
    this.socket.on('workforce_location_update', callback);
    return () => this.socket?.off('workforce_location_update', callback);
  }

  onNotification(callback: (notification: any) => void): () => void {
    if (!this.socket) return () => {};
    
    this.socket.on('notification', callback);
    return () => this.socket?.off('notification', callback);
  }

  onConnect(callback: () => void): () => void {
    if (!this.socket) return () => {};
    
    this.socket.on('connect', callback);
    return () => this.socket?.off('connect', callback);
  }

  onDisconnect(callback: () => void): () => void {
    if (!this.socket) return () => {};
    
    this.socket.on('disconnect', callback);
    return () => this.socket?.off('disconnect', callback);
  }

  onError(callback: (error: Error) => void): () => void {
    if (!this.socket) return () => {};
    
    this.socket.on('error', callback);
    return () => this.socket?.off('error', callback);
  }
}

// Create singleton instance
export const socketService = new SocketService();

// React hook for Socket.io
export const useSocket = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const handleConnect = () => {
      setIsConnected(true);
      setError(null);
    };

    const handleDisconnect = () => {
      setIsConnected(false);
    };

    const handleError = (err: Error) => {
      setError(err);
      setIsConnected(false);
    };

    // Set up event listeners
    const unsubscribeConnect = socketService.onConnect(handleConnect);
    const unsubscribeDisconnect = socketService.onDisconnect(handleDisconnect);
    const unsubscribeError = socketService.onError(handleError);

    return () => {
      unsubscribeConnect();
      unsubscribeDisconnect();
      unsubscribeError();
    };
  }, []);

  const connect = useCallback(async (token?: string) => {
    try {
      await socketService.connect(token);
    } catch (err) {
      setError(err as Error);
      throw err;
    }
  }, []);

  const disconnect = useCallback(() => {
    socketService.disconnect();
  }, []);

  return {
    isConnected,
    error,
    connect,
    disconnect,
    socketService,
  };
};
