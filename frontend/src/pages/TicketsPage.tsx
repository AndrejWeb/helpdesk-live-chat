import { useEffect, useState, useCallback } from 'react';
import { useTickets } from '../hooks/useTickets';
import { TicketList } from '../components/tickets/TicketList';
import { TicketFilters } from '../components/tickets/TicketFilters';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { TicketStatus, TicketPriority, TicketCategory } from '../types';

export default function TicketsPage() {
  const { tickets, total, totalPages, loading, fetchTickets } = useTickets();
  const [status, setStatus] = useState<TicketStatus | ''>('');
  const [priority, setPriority] = useState<TicketPriority | ''>('');
  const [category, setCategory] = useState<TicketCategory | ''>('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const load = useCallback(() => {
    fetchTickets({
      status: status || undefined,
      priority: priority || undefined,
      category: category || undefined,
      search: search || undefined,
      page,
      limit: 15,
    });
  }, [status, priority, category, search, page, fetchTickets]);

  useEffect(() => {
    load();
  }, [load]);

  // Reset to page 1 on filter changes
  useEffect(() => {
    setPage(1);
  }, [status, priority, category, search]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tickets</h1>
          <p className="text-sm text-gray-500 mt-1">{total} total tickets</p>
        </div>
      </div>

      <TicketFilters
        status={status}
        priority={priority}
        category={category}
        search={search}
        onStatusChange={setStatus}
        onPriorityChange={setPriority}
        onCategoryChange={setCategory}
        onSearchChange={setSearch}
      />

      {loading ? <LoadingSpinner /> : <TicketList tickets={tickets} />}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-white rounded-xl border border-gray-200 px-4 py-3">
          <p className="text-sm text-gray-500">
            Page {page} of {totalPages}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="p-2 border rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="p-2 border rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
