export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  skills: string[];
  location?: Geolocation;
  contact: {
    phone?: string;
    slack?: string;
  };
  avatar?: string;
  isActive: boolean;
  clockedIn: boolean;
}

export type UserRole = 'technician' | 'dispatcher' | 'manager' | 'admin';

export interface Ticket {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  status: TicketStatus;
  category: TicketCategory;
  assignedTo?: string; // User ID
  createdBy: string; // User ID
  site: Site;
  location?: Location;
  slaDeadline?: Date;
  createdAt: Date;
  updatedAt: Date;
  workLogs: WorkLog[];
  assets: Asset[];
  tags: string[];
}

export type Priority = 'low' | 'medium' | 'high' | 'critical';
export type TicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed' | 'escalated';
export type TicketCategory = 'hardware' | 'software' | 'move' | 'network' | 'security';

export interface WorkLog {
  id: string;
  ticketId: string;
  userId: string;
  message: string;
  timestamp: Date;
  attachments: Attachment[];
  type: 'comment' | 'status_change' | 'assignment' | 'photo';
}

export interface Attachment {
  id: string;
  filename: string;
  url: string;
  type: 'image' | 'document' | 'video';
  size: number;
  uploadedAt: Date;
}

export interface Site {
  id: string;
  name: string;
  address: string;
  floorPlans: FloorPlan[];
  coordinates: {
    lat: number;
    lng: number;
  };
}

export interface FloorPlan {
  id: string;
  siteId: string;
  name: string;
  floor: string;
  imageUrl: string;
  svgUrl?: string;
  bounds?: {
    southWest: [number, number];
    northEast: [number, number];
  };
  assets: Asset[];
  hotspots: Hotspot[];
}

export interface Asset {
  id: string;
  name: string;
  type: AssetType;
  location: {
    x: number;
    y: number;
    floorPlanId: string;
  };
  status: 'active' | 'inactive' | 'maintenance' | 'retired';
  serialNumber?: string;
  ipAddress?: string;
  model?: string;
  manufacturer?: string;
  installDate?: Date;
  lastMaintenance?: Date;
}

export type AssetType = 'workstation' | 'server' | 'switch' | 'router' | 'printer' | 'camera' | 'access_point' | 'other';

export interface Hotspot {
  id: string;
  floorPlanId: string;
  name: string;
  location: {
    x: number;
    y: number;
  };
  type: 'cubicle' | 'office' | 'meeting_room' | 'server_room' | 'break_room' | 'entrance';
  searchable: boolean;
}

export interface Location {
  id: string;
  name: string;
  description?: string;
  floorPlanId: string;
  coordinates: {
    x: number;
    y: number;
  };
}

export interface Geolocation {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: Date;
}

export interface Chat {
  id: string;
  type: 'ticket' | 'site' | 'direct';
  participants: string[]; // User IDs
  name: string;
  ticketId?: string;
  siteId?: string;
  lastMessage?: Message;
  createdAt: Date;
  updatedAt: Date;
}

export interface Message {
  id: string;
  chatId: string;
  userId: string;
  content: string;
  timestamp: Date;
  attachments: Attachment[];
  mentions: string[]; // User IDs
  reactions: MessageReaction[];
  type: 'text' | 'system' | 'file';
}

export interface MessageReaction {
  emoji: string;
  userId: string;
}

export interface Deployment {
  id: string;
  name: string;
  type: DeploymentType;
  status: DeploymentStatus;
  description: string;
  startDate: Date;
  endDate?: Date;
  assignedTechnicians: string[]; // User IDs
  affectedAssets: string[]; // Asset IDs
  scripts: DeploymentScript[];
  progress: number; // 0-100
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export type DeploymentType = 'software' | 'hardware_move' | 'network_upgrade' | 'security_patch';
export type DeploymentStatus = 'planned' | 'in_progress' | 'completed' | 'failed' | 'cancelled';

export interface DeploymentScript {
  id: string;
  name: string;
  description: string;
  scriptType: 'powershell' | 'batch' | 'shell' | 'windows_store';
  content: string;
  parameters: ScriptParameter[];
  timeout: number; // seconds
  retryCount: number;
}

export interface ScriptParameter {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'select';
  required: boolean;
  defaultValue?: any;
  options?: string[]; // For select type
  description?: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: any; // Additional data for deep linking
  read: boolean;
  createdAt: Date;
  expiresAt?: Date;
}

export type NotificationType = 'ticket_assigned' | 'ticket_updated' | 'message_received' | 'deployment_started' | 'deployment_completed' | 'system_alert';

export interface DashboardStats {
  ticketsOpen: number;
  ticketsInProgress: number;
  ticketsOverdue: number;
  deploymentsActive: number;
  techniciansActive: number;
  averageResolutionTime: number; // hours
  slaCompliance: number; // percentage
}

export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  errors?: string[];
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasNext: boolean;
  hasPrev: boolean;
}
