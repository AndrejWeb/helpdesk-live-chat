import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Clock } from 'lucide-react';
import type { Ticket, TicketStatus, TicketPriority, TicketCategory, User } from '../../types';

interface TicketDetailProps {
  ticket: Ticket;
  agents?: User[];
  onUpdate: (data: Record<string, unknown>) => void;
  isAgent: boolean;
}

const statuses: TicketStatus[] = ['open', 'in_progress', 'waiting', 'resolved', 'closed'];
const priorities: TicketPriority[] = ['low', 'medium', 'high', 'urgent'];
const categories: TicketCategory[] = ['billing', 'technical', 'general', 'feature_request', 'bug'];

function entityId(value: unknown): string {
  if (typeof value === 'string') {
    const normalized = value.trim();
    if (!normalized || normalized === 'undefined' || normalized === 'null') return '';
    return normalized;
  }
  if (value && typeof value === 'object') {
    const entity = value as Record<string, unknown>;
    if ('id' in entity) return entityId(entity.id);
    if ('_id' in entity) return entityId(entity._id);
    if (typeof entity.toString === 'function') {
      const normalized = String(entity.toString()).trim();
      if (normalized && normalized !== '[object Object]') return normalized;
    }
  }
  return '';
}

function formatSlaMinutes(minutes: number): string {
  const abs = Math.abs(minutes);
  const days = Math.floor(abs / 1440);
  const hours = Math.floor((abs % 1440) / 60);
  const mins = abs % 60;

  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
}

export function TicketDetail({ ticket, agents = [], onUpdate, isAgent }: TicketDetailProps) {
  const assignedAgentId = entityId(ticket.assignedAgent);
  const ticketCustomerId = entityId(ticket.customer);
  const ticketCustomer = agents.find((candidate) => candidate.id === ticketCustomerId && candidate.role === 'customer');
  const assigneeOptions = agents.filter((candidate) => candidate.role === 'agent' || candidate.id === assignedAgentId);

  const slaMinutes = ticket.slaDeadline
    ? Math.round((new Date(ticket.slaDeadline).getTime() - Date.now()) / 60000)
    : null;
  const isOverdue = slaMinutes !== null && slaMinutes < 0;
  const slaDisplay = slaMinutes !== null ? formatSlaMinutes(slaMinutes) : null;

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-5">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <p className="text-xs text-gray-500 font-mono">#{ticket.ticketNumber}</p>
          <h2 className="text-xl font-bold text-gray-900 mt-1">{ticket.subject}</h2>
        </div>
        {slaMinutes !== null && slaDisplay && (
          <div
            className={`flex items-center gap-1.5 text-sm ${
              isOverdue ? 'text-red-600' : slaMinutes < 60 ? 'text-amber-600' : 'text-gray-500'
            }`}
          >
            <Clock size={16} />
            <span>SLA: {slaDisplay} {isOverdue ? 'overdue' : 'remaining'}</span>
          </div>
        )}
      </div>

      {ticket.csatRating && (
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">CSAT:</span>
          <div className="flex gap-0.5">
            {[1, 2, 3, 4, 5].map((s) => (
              <span key={s} className={`text-lg ${s <= ticket.csatRating! ? 'text-yellow-400' : 'text-gray-300'}`}>★</span>
            ))}
          </div>
          {ticket.csatComment && <span className="text-sm text-gray-500 italic">"{ticket.csatComment}"</span>}
        </div>
      )}

      {isAgent && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-gray-100">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Status</label>
            <select
              value={ticket.status}
              onChange={(e) => onUpdate({ status: e.target.value as TicketStatus })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              {statuses.map((s) => (
                <option key={s} value={s}>{s.replace('_', ' ')}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Priority</label>
            <select
              value={ticket.priority}
              onChange={(e) => onUpdate({ priority: e.target.value as TicketPriority })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              {priorities.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Category</label>
            <select
              value={ticket.category}
              onChange={(e) => onUpdate({ category: e.target.value as TicketCategory })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              {categories.map((c) => (
                <option key={c} value={c}>{c.replace('_', ' ')}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Assigned Agent</label>
            <select
              value={assignedAgentId}
              onChange={(e) => onUpdate({ assignedAgent: e.target.value || null })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">Unassigned</option>
              {assigneeOptions.map((a) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
              {ticketCustomer && (
                <option value={`customer:${ticketCustomer.id}`} disabled>
                  Ticket Customer: {ticketCustomer.name}
                </option>
              )}
            </select>
          </div>
        </div>
      )}

      {isAgent && (
        <div className="flex gap-2 pt-2">
          {ticket.status !== 'closed' && (
            <Button variant="danger" size="sm" onClick={() => onUpdate({ status: 'closed' })}>
              Close Ticket
            </Button>
          )}
          {ticket.status === 'closed' && (
            <Button variant="secondary" size="sm" onClick={() => onUpdate({ status: 'open' })}>
              Reopen Ticket
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
