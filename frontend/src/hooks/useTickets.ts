import { useState, useCallback } from 'react';
import apiClient, { apiClientRaw } from '../api/client';
import type { Ticket, TicketMessage, TicketFilters, PaginatedResponse } from '../types';
import { useAuthStore } from '../stores/authStore';

type TicketWithMessages = Ticket & { messages?: TicketMessage[] };

function objectId(value: unknown): string {
  if (typeof value === 'string') {
    const normalized = value.trim();
    if (!normalized || normalized === 'undefined' || normalized === 'null') return '';
    return normalized;
  }
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    if ('id' in record) return objectId(record.id);
    if ('_id' in record) return objectId(record._id);
    if (typeof record.toString === 'function') {
      const normalized = String(record.toString()).trim();
      if (normalized && normalized !== '[object Object]') return normalized;
    }
  }
  return '';
}

function normalizeUser(raw: unknown): unknown {
  if (!raw || typeof raw !== 'object') return raw;
  const user = raw as Record<string, unknown>;
  return {
    ...user,
    id: objectId(user.id ?? user._id),
  };
}

function normalizeMessage(raw: unknown): TicketMessage {
  const message = raw as Record<string, unknown>;
  const type = String(message.type ?? '');

  return {
    ...(message as unknown as TicketMessage),
    id: objectId(message.id ?? message._id),
    sender: normalizeUser(message.sender) as TicketMessage['sender'],
    isInternal: Boolean(message.isInternal ?? type === 'internal_note'),
    createdAt: String(message.createdAt ?? ''),
  };
}

function normalizeTicket(raw: unknown): TicketWithMessages {
  const ticket = raw as Record<string, unknown>;
  const messages = Array.isArray(ticket.messages) ? ticket.messages.map(normalizeMessage) : [];

  return {
    ...(ticket as unknown as TicketWithMessages),
    id: objectId(ticket.id ?? ticket._id),
    customer: normalizeUser(ticket.customer) as Ticket['customer'],
    assignedAgent: normalizeUser(ticket.assignedAgent) as Ticket['assignedAgent'],
    messages,
  };
}

function normalizeTicketUpdatePayload(data: Record<string, unknown>): Record<string, unknown> {
  const payload = { ...data } as Record<string, unknown>;
  if (!('assignedAgent' in payload)) return payload;

  const assignedAgent = payload.assignedAgent;
  if (!assignedAgent) {
    payload.assignedAgent = null;
    return payload;
  }

  if (typeof assignedAgent === 'string') {
    payload.assignedAgent = assignedAgent;
    return payload;
  }

  if (assignedAgent && typeof assignedAgent === 'object') {
    const assigned = assignedAgent as Record<string, unknown>;
    payload.assignedAgent = objectId(assigned.id ?? assigned._id);
    return payload;
  }

  payload.assignedAgent = null;
  return payload;
}

function applyTicketListResponse(
  raw: unknown,
  setTickets: (tickets: Ticket[]) => void,
  setTotal: (total: number) => void,
  setTotalPages: (totalPages: number) => void
): void {
  if (Array.isArray(raw)) {
    const items = raw.map(normalizeTicket);
    setTickets(items as Ticket[]);
    setTotal(items.length);
    setTotalPages(1);
    return;
  }

  const data = raw as
    | (Partial<PaginatedResponse<Ticket>> & {
        meta?: { total?: number; totalPages?: number };
      })
    | undefined;
  const items = Array.isArray(data?.data) ? data.data.map(normalizeTicket) : [];
  const total = data?.meta?.total ?? data?.total;
  const totalPages = data?.meta?.totalPages ?? data?.totalPages;
  setTickets(items as Ticket[]);
  setTotal(typeof total === 'number' ? total : items.length);
  setTotalPages(typeof totalPages === 'number' ? totalPages : 1);
}

export function useTickets() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchTickets = useCallback(async (filters: TicketFilters) => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = {
        page: filters.page,
        limit: filters.limit,
      };
      if (filters.status) params.status = filters.status;
      if (filters.priority) params.priority = filters.priority;
      if (filters.category) params.category = filters.category;
      if (filters.assignedAgent) params.assignedAgent = filters.assignedAgent;
      if (filters.search) params.search = filters.search;

      const res = await apiClientRaw.get('/tickets', { params });
      applyTicketListResponse(res.data, setTickets, setTotal, setTotalPages);
    } catch {
      setTickets([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchMyTickets = useCallback(async (page = 1, limit = 10) => {
    setLoading(true);
    try {
      const res = await apiClientRaw.get('/my-tickets', { params: { page, limit } });
      applyTicketListResponse(res.data, setTickets, setTotal, setTotalPages);
    } catch {
      setTickets([]);
    } finally {
      setLoading(false);
    }
  }, []);

  return { tickets, total, totalPages, loading, fetchTickets, fetchMyTickets };
}

export function useTicketDetail() {
  const role = useAuthStore((s) => s.user?.role);
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [messages, setMessages] = useState<TicketMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const ticketBasePath = role === 'customer' ? '/my-tickets' : '/tickets';

  const fetchTicket = useCallback(async (id: string) => {
    setLoading(true);
    try {
      const tRes = await apiClient.get<Ticket>(`${ticketBasePath}/${id}`);
      const normalized = normalizeTicket(tRes.data);
      setTicket(normalized);
      setMessages(Array.isArray(normalized.messages) ? (normalized.messages as unknown as TicketMessage[]) : []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [ticketBasePath]);

  const sendMessage = useCallback(async (id: string, content: string, isInternal = false) => {
    const res = await apiClient.post<Ticket>(`${ticketBasePath}/${id}/messages`, { content, isInternal });
    const updated = normalizeTicket(res.data);
    setTicket(updated);
    setMessages(Array.isArray(updated.messages) ? (updated.messages as unknown as TicketMessage[]) : []);
  }, [ticketBasePath]);

  const updateTicket = useCallback(async (id: string, data: Record<string, unknown>) => {
    const payload = normalizeTicketUpdatePayload(data);
    const res = await apiClient.put<Ticket>(`/tickets/${id}`, payload);
    setTicket(normalizeTicket(res.data));
  }, []);

  const rateTicket = useCallback(async (id: string, rating: number, comment: string) => {
    const res = await apiClient.post<Ticket>(`${ticketBasePath}/${id}/rate`, { rating, comment });
    setTicket(normalizeTicket(res.data));
  }, [ticketBasePath]);

  return { ticket, messages, loading, fetchTicket, sendMessage, updateTicket, rateTicket };
}
