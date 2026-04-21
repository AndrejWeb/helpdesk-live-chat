import { Badge } from '../ui/Badge';
import type { Ticket } from '../../types';

interface TicketCardProps {
  ticket: Ticket;
  onClick?: () => void;
}

const priorityVariant: Record<string, 'default' | 'success' | 'warning' | 'danger' | 'info'> = {
  low: 'default',
  medium: 'info',
  high: 'warning',
  urgent: 'danger',
};

export function TicketCard({ ticket, onClick }: TicketCardProps) {
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow cursor-pointer"
    >
      <div className="flex items-start justify-between mb-2">
        <h4 className="font-medium text-gray-900 text-sm truncate flex-1">{ticket.subject}</h4>
        <Badge variant={priorityVariant[ticket.priority] || 'default'}>{ticket.priority}</Badge>
      </div>
      <p className="text-xs text-gray-500 mb-2">#{ticket.ticketNumber}</p>
      <div className="flex items-center justify-between text-xs text-gray-500">
        <span>{ticket.customer?.name || 'Unknown'}</span>
        <span>{new Date(ticket.createdAt).toLocaleDateString()}</span>
      </div>
    </div>
  );
}
