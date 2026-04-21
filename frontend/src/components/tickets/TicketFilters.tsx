import { Search, Filter } from 'lucide-react';
import type { TicketStatus, TicketPriority, TicketCategory } from '../../types';

interface TicketFiltersProps {
  status: TicketStatus | '';
  priority: TicketPriority | '';
  category: TicketCategory | '';
  search: string;
  onStatusChange: (v: TicketStatus | '') => void;
  onPriorityChange: (v: TicketPriority | '') => void;
  onCategoryChange: (v: TicketCategory | '') => void;
  onSearchChange: (v: string) => void;
}

export function TicketFilters({
  status, priority, category, search,
  onStatusChange, onPriorityChange, onCategoryChange, onSearchChange,
}: TicketFiltersProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <div className="flex flex-wrap gap-3 items-center">
        <div className="flex items-center gap-2 text-gray-500">
          <Filter size={18} />
          <span className="text-sm font-medium">Filters</span>
        </div>

        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search tickets..."
            className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <select
          value={status}
          onChange={(e) => onStatusChange(e.target.value as TicketStatus | '')}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
        >
          <option value="">All Statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="waiting">Waiting</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>

        <select
          value={priority}
          onChange={(e) => onPriorityChange(e.target.value as TicketPriority | '')}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
        >
          <option value="">All Priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="urgent">Urgent</option>
        </select>

        <select
          value={category}
          onChange={(e) => onCategoryChange(e.target.value as TicketCategory | '')}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
        >
          <option value="">All Categories</option>
          <option value="billing">Billing</option>
          <option value="technical">Technical</option>
          <option value="general">General</option>
          <option value="feature_request">Feature Request</option>
          <option value="bug">Bug</option>
        </select>
      </div>
    </div>
  );
}
