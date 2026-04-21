import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTickets } from '../hooks/useTickets';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { Plus } from 'lucide-react';
import apiClient from '../api/client';

export default function MyTicketsPage() {
  const { tickets, loading, fetchMyTickets } = useTickets();
  const navigate = useNavigate();
  const [showCreate, setShowCreate] = useState(false);
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('general');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchMyTickets();
  }, [fetchMyTickets]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      await apiClient.post('/my-tickets', { subject, description, category });
      setShowCreate(false);
      setSubject('');
      setDescription('');
      setCategory('general');
      fetchMyTickets();
    } catch {
      // ignore
    } finally {
      setCreating(false);
    }
  };

  const statusVariant: Record<string, 'default' | 'success' | 'warning' | 'info' | 'purple'> = {
    open: 'info',
    in_progress: 'warning',
    waiting: 'purple',
    resolved: 'success',
    closed: 'default',
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Tickets</h1>
          <p className="text-sm text-gray-500 mt-1">Track your support requests</p>
        </div>
        <Button onClick={() => setShowCreate(true)}>
          <Plus size={16} className="mr-1.5" />
          New Ticket
        </Button>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="space-y-3">
          {tickets.map((ticket) => (
            <div
              key={ticket.id}
              onClick={() => navigate(`/my-tickets/${ticket.id}`)}
              className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow cursor-pointer"
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-xs font-mono text-gray-400">#{ticket.ticketNumber}</p>
                  <h3 className="font-medium text-gray-900">{ticket.subject}</h3>
                </div>
                <Badge variant={statusVariant[ticket.status] || 'default'}>
                  {ticket.status.replace('_', ' ')}
                </Badge>
              </div>
              <p className="text-sm text-gray-500 line-clamp-2">{ticket.description}</p>
              <p className="text-xs text-gray-400 mt-2">{new Date(ticket.createdAt).toLocaleDateString()}</p>
            </div>
          ))}
          {tickets.length === 0 && (
            <div className="text-center py-12 text-gray-400">
              <p className="text-lg font-medium">No tickets yet</p>
              <p className="text-sm mt-1">Create a ticket to get support</p>
            </div>
          )}
        </div>
      )}

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Create New Ticket">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="general">General</option>
              <option value="billing">Billing</option>
              <option value="technical">Technical</option>
              <option value="feature_request">Feature Request</option>
              <option value="bug">Bug</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows={5}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none resize-none"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button type="submit" loading={creating}>Create Ticket</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
