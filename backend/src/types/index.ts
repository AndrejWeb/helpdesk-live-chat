import { Request } from 'express';
import { Types } from 'mongoose';

export interface JwtPayload {
  id: string;
  role: string;
}

export interface AuthRequest extends Request {
  user?: {
    id: string;
    role: string;
  };
}

export interface PaginationQuery {
  page?: string;
  limit?: string;
  search?: string;
  sort?: string;
  order?: string;
}

export interface TicketFilterQuery extends PaginationQuery {
  status?: string;
  priority?: string;
  category?: string;
  assignedAgent?: string;
  customer?: string;
}

export interface IUser {
  _id: Types.ObjectId;
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'agent' | 'customer';
  avatar?: string;
  department?: string;
  isOnline: boolean;
  lastSeen: Date;
  settings: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

export interface ITicketMessage {
  _id?: Types.ObjectId;
  sender: Types.ObjectId;
  content: string;
  type: 'reply' | 'internal_note' | 'system';
  attachments: string[];
  createdAt: Date;
}

export interface ITicket {
  _id: Types.ObjectId;
  ticketNumber: string;
  subject: string;
  description: string;
  status: 'open' | 'in_progress' | 'waiting' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  category: 'general' | 'technical' | 'billing' | 'feature_request' | 'bug';
  channel: 'web' | 'email' | 'chat' | 'phone';
  customer: Types.ObjectId;
  assignedAgent?: Types.ObjectId;
  department?: string;
  tags: string[];
  slaDeadline?: Date;
  slaBreached: boolean;
  satisfactionRating?: number;
  satisfactionComment?: string;
  messages: ITicketMessage[];
  createdAt: Date;
  updatedAt: Date;
}

export interface IChatMessage {
  _id?: Types.ObjectId;
  sender: Types.ObjectId;
  content: string;
  type: 'text' | 'system' | 'canned';
  createdAt: Date;
}

export interface IChatSession {
  _id: Types.ObjectId;
  customer: Types.ObjectId;
  agent?: Types.ObjectId;
  status: 'waiting' | 'active' | 'closed';
  department?: string;
  rating?: number;
  ratingComment?: string;
  messages: IChatMessage[];
  startedAt: Date;
  endedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface IKnowledgeBaseArticle {
  votes: Array<{
    user: Types.ObjectId;
    helpful: boolean;
    votedAt: Date;
  }>;
  _id: Types.ObjectId;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  category: string;
  tags: string[];
  author: Types.ObjectId;
  status: 'draft' | 'published';
  viewCount: number;
  helpfulCount: number;
  notHelpfulCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICannedResponse {
  _id: Types.ObjectId;
  title: string;
  content: string;
  category: string;
  shortcut: string;
  createdBy: Types.ObjectId;
  isGlobal: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ISLAPolicy {
  _id: Types.ObjectId;
  name: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  responseTime: number;
  resolutionTime: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
