import { useNavigate } from 'react-router-dom';
import { Badge } from '../ui/Badge';
import type { Ticket } from '../../types';

interface TicketListProps {
  tickets: Ticket[];
}

const priorityVariant: Record<string, 'default' | 'success' | 'warning' | 'danger' | 'info'> = {
  low: 'default',
  medium: 'info',
  high: 'warning',
  urgent: 'danger',
};

const statusVariant: Record<string, 'default' | 'success' | 'warning' | 'danger' | 'info' | 'purple'> = {
  open: 'info',
  in_progress: 'warning',
  waiting: 'purple',
  resolved: 'success',
  closed: 'default',
};

export function TicketList({ tickets }: TicketListProps) {
  const navigate = useNavigate();

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="text-left py-3 px-4 font-medium text-gray-500">#</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">Subject</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">Customer</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">Status</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">Priority</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">Category</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">Agent</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">Created</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((ticket) => (
              <tr
                key={ticket.id}
                onClick={() => navigate(`/tickets/${ticket.id}`)}
                className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors"
              >
                <td className="py-3 px-4 font-mono text-xs text-gray-500">{ticket.ticketNumber}</td>
                <td className="py-3 px-4 font-medium text-gray-900 max-w-xs truncate">{ticket.subject}</td>
                <td className="py-3 px-4 text-gray-700">{ticket.customer?.name || '—'}</td>
                <td className="py-3 px-4">
                  <Badge variant={statusVariant[ticket.status] || 'default'}>
                    {ticket.status.replace('_', ' ')}
                  </Badge>
                </td>
                <td className="py-3 px-4">
                  <Badge variant={priorityVariant[ticket.priority] || 'default'}>
                    {ticket.priority}
                  </Badge>
                </td>
                <td className="py-3 px-4 text-gray-700">{ticket.category?.replace('_', ' ') || '—'}</td>
                <td className="py-3 px-4 text-gray-700">{ticket.assignedAgent?.name || 'Unassigned'}</td>
                <td className="py-3 px-4 text-gray-500 text-xs">
                  {new Date(ticket.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
            {tickets.length === 0 && (
              <tr>
                <td colSpan={8} className="py-12 text-center text-gray-400">No tickets found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
