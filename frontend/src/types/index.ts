// ── User & Auth ──
export type UserRole = 'admin' | 'agent' | 'customer';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  isOnline?: boolean;
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  loadUser: () => Promise<void>;
}

// ── Tickets ──
export type TicketStatus = 'open' | 'in_progress' | 'waiting' | 'resolved' | 'closed';
export type TicketPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TicketCategory = 'billing' | 'technical' | 'general' | 'feature_request' | 'bug';

export interface Ticket {
  id: string;
  ticketNumber: string;
  subject: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  category: TicketCategory;
  customer: User;
  assignedAgent?: User;
  slaDeadline?: string;
  csatRating?: number;
  csatComment?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TicketMessage {
  id: string;
  ticketId: string;
  sender: User;
  content: string;
  isInternal: boolean;
  createdAt: string;
}

export interface TicketFilters {
  status?: TicketStatus;
  priority?: TicketPriority;
  category?: TicketCategory;
  assignedAgent?: string;
  search?: string;
  page: number;
  limit: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  totalPages: number;
}

// ── Chat ──
export type ChatStatus = 'waiting' | 'active' | 'ended';

export interface ChatSession {
  id: string;
  customer: User;
  agent?: User;
  status: ChatStatus;
  startedAt: string;
  endedAt?: string;
  rating?: number;
}

export interface ChatMessage {
  id: string;
  sessionId: string;
  sender: User;
  content: string;
  createdAt: string;
}

export interface ChatState {
  sessions: ChatSession[];
  activeSession: ChatSession | null;
  messages: ChatMessage[];
  queue: ChatSession[];
  isTyping: boolean;
  setActiveSession: (session: ChatSession | null) => void;
  addMessage: (message: ChatMessage) => void;
  setSessions: (sessions: ChatSession[]) => void;
  setQueue: (queue: ChatSession[]) => void;
  setTyping: (typing: boolean) => void;
  updateSession: (session: ChatSession) => void;
  setMessages: (messages: ChatMessage[]) => void;
}

// ── Knowledge Base ──
export interface Article {
  id: string;
  title: string;
  slug: string;
  content: string;
  category: string;
  author: User;
  helpfulVotes: number;
  notHelpfulVotes: number;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

// ── Canned Responses ──
export interface CannedResponse {
  id: string;
  title: string;
  content: string;
  shortcut: string;
  category: string;
  createdBy: User;
}

// ── SLA Policies ──
export interface SLAPolicy {
  id: string;
  priority: TicketPriority;
  responseTime: number; // minutes
  resolutionTime: number; // minutes
  active: boolean;
}

// ── Dashboard ──
export interface DashboardStats {
  openTickets: number;
  unassignedTickets: number;
  avgResponseTime: number;
  csatScore: number;
  liveChatsWaiting: number;
}

export interface TicketTrend {
  date: string;
  opened: number;
  resolved: number;
}

export interface CategoryDistribution {
  name: string;
  value: number;
}

export interface AgentPerformanceRow {
  agent: User;
  ticketsResolved: number;
  avgResponseTime: number;
  csatScore: number;
  activeChats: number;
}

// ── Notifications ──
export interface Notification {
  id: string;
  type: 'ticket_assigned' | 'ticket_updated' | 'new_chat' | 'chat_message' | 'info';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}
