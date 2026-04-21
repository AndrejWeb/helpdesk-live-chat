import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useTicketDetail } from '../hooks/useTickets';
import { useAuthStore } from '../stores/authStore';
import { TicketDetail } from '../components/tickets/TicketDetail';
import { TicketConversation } from '../components/tickets/TicketConversation';
import { MessageComposer } from '../components/tickets/MessageComposer';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { Star } from 'lucide-react';
import { Button } from '../components/ui/Button';
import apiClient from '../api/client';
import type { User } from '../types';

function objectId(value: unknown): string {
  if (typeof value === 'string') {
    const normalized = value.trim();
    if (!normalized || normalized === 'undefined' || normalized === 'null') return '';
    return normalized;
  }
  if (value && typeof value === 'object') {
    const user = value as Record<string, unknown>;
    if ('id' in user) return objectId(user.id);
    if ('_id' in user) return objectId(user._id);
    if (typeof user.toString === 'function') {
      const normalized = String(user.toString()).trim();
      if (normalized && normalized !== '[object Object]') return normalized;
    }
  }
  return '';
}

function normalizeUser(raw: unknown): User {
  const user = (raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}) as Record<string, unknown>;
  return {
    ...(user as unknown as User),
    id: objectId(user.id ?? user._id),
    name: String(user.name ?? 'Unknown'),
    email: String(user.email ?? ''),
    role: (user.role as User['role']) || 'customer',
    createdAt: String(user.createdAt ?? ''),
  };
}

export default function TicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { ticket, messages, loading, fetchTicket, sendMessage, updateTicket, rateTicket } = useTicketDetail();
  const { user } = useAuthStore();
  const [agents, setAgents] = useState<User[]>([]);
  const [showRating, setShowRating] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');

  const isAgent = user?.role === 'admin' || user?.role === 'agent';

  useEffect(() => {
    if (id) fetchTicket(id);
  }, [id, fetchTicket]);

  useEffect(() => {
    if (isAgent) {
      const params: Record<string, string | number> = { role: 'agent', limit: 100 };
      const ticketCustomerId = objectId(ticket?.customer);
      if (ticketCustomerId) {
        params.includeUserId = ticketCustomerId;
      }
      apiClient
        .get<User[]>('/users', { params })
        .then((res) => {
          const all = Array.isArray(res.data) ? res.data.map((item) => normalizeUser(item)) : [];
          const deduped = Array.from(new Map(all.filter((item) => item.id).map((item) => [item.id, item])).values());
          setAgents(deduped);
        })
        .catch(() => {});
    }
  }, [isAgent, ticket?.customer]);

  const handleUpdate = (data: Record<string, unknown>) => {
    if (id) updateTicket(id, data);
  };

  const handleSend = (content: string, isInternal: boolean) => {
    if (id) sendMessage(id, content, isInternal);
  };

  const handleRate = () => {
    if (id && rating > 0) {
      rateTicket(id, rating, comment);
      setShowRating(false);
    }
  };

  if (loading || !ticket) return <LoadingSpinner />;

  return (
    <div className="space-y-4">
      <TicketDetail ticket={ticket} agents={agents} onUpdate={handleUpdate} isAgent={isAgent} />

      <TicketConversation messages={messages} />

      {/* CSAT rating for customer on resolved tickets */}
      {user?.role === 'customer' && ticket.status === 'resolved' && !ticket.csatRating && (
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          {!showRating ? (
            <Button onClick={() => setShowRating(true)} variant="secondary">
              <Star size={16} className="mr-1.5" />
              Rate this ticket
            </Button>
          ) : (
            <div className="space-y-3">
              <p className="text-sm font-medium text-gray-700">How would you rate your experience?</p>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button key={s} onClick={() => setRating(s)}>
                    <Star
                      size={28}
                      className={s <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}
                    />
                  </button>
                ))}
              </div>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Optional comment..."
                rows={2}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
              <Button onClick={handleRate} size="sm" disabled={rating === 0}>Submit Rating</Button>
            </div>
          )}
        </div>
      )}

      <MessageComposer onSend={handleSend} showInternalToggle={isAgent} />
    </div>
  );
}
