import { useEffect } from 'react';
import { useDashboard } from '../hooks/useDashboard';
import { useAuthStore } from '../stores/authStore';
import { StatsCards } from '../components/dashboard/StatsCards';
import { TicketTrends } from '../components/dashboard/TicketTrends';
import { CategoryChart } from '../components/dashboard/CategoryChart';
import { AgentPerformance } from '../components/dashboard/AgentPerformance';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { Plus, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';

export default function DashboardPage() {
  const { stats, trends, categories, agents, loading, fetchDashboard } = useDashboard();
  const { user } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  if (loading && !stats) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">Welcome back, {user?.name}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={fetchDashboard}>
            <RefreshCw size={16} className="mr-1.5" />
            Refresh
          </Button>
          <Button size="sm" onClick={() => navigate('/tickets')}>
            <Plus size={16} className="mr-1.5" />
            New Ticket
          </Button>
        </div>
      </div>

      <StatsCards stats={stats} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TicketTrends data={trends} />
        <CategoryChart data={categories} />
      </div>

      {user?.role === 'admin' && <AgentPerformance agents={agents} />}
    </div>
  );
}
