import { Ticket, Clock, BarChart3, MessageSquare, Users } from 'lucide-react';
import type { DashboardStats } from '../../types';

interface StatsCardsProps {
  stats: DashboardStats | null;
}

const cards = [
  { key: 'openTickets' as const, label: 'Open Tickets', icon: Ticket, color: 'text-blue-600 bg-blue-100' },
  { key: 'unassignedTickets' as const, label: 'Unassigned (All)', icon: Users, color: 'text-orange-600 bg-orange-100' },
  { key: 'avgResponseTime' as const, label: 'Avg Response', icon: Clock, color: 'text-green-600 bg-green-100', suffix: 'm' },
  { key: 'csatScore' as const, label: 'CSAT Score', icon: BarChart3, color: 'text-purple-600 bg-purple-100', suffix: '%' },
  { key: 'liveChatsWaiting' as const, label: 'Chats Waiting', icon: MessageSquare, color: 'text-red-600 bg-red-100' },
];

export function StatsCards({ stats }: StatsCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {cards.map(({ key, label, icon: Icon, color, suffix }) => (
        <div key={key} className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">{label}</p>
              <p className="mt-1 text-2xl font-bold text-gray-900">
                {stats ? `${stats[key]}${suffix || ''}` : '—'}
              </p>
            </div>
            <div className={`p-3 rounded-lg ${color}`}>
              <Icon size={22} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
