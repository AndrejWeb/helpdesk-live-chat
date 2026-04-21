import { useEffect, useState } from 'react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import apiClient from '../api/client';
import type { SLAPolicy, TicketPriority } from '../types';

export default function SLAPoliciesPage() {
  const [policies, setPolicies] = useState<SLAPolicy[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState({ responseTime: 0, resolutionTime: 0 });

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get<SLAPolicy[]>('/sla-policies');
      setPolicies(Array.isArray(res.data) ? res.data : []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, []);

  const handleEdit = (policy: SLAPolicy) => {
    setEditing(policy.id);
    setForm({ responseTime: policy.responseTime, resolutionTime: policy.resolutionTime });
  };

  const handleSave = async (id: string) => {
    await apiClient.put(`/sla-policies/${id}`, form);
    setEditing(null);
    fetch();
  };

  const handleToggle = async (id: string, active: boolean) => {
    await apiClient.put(`/sla-policies/${id}`, { active: !active });
    fetch();
  };

  const priorityColors: Record<TicketPriority, 'default' | 'info' | 'warning' | 'danger'> = {
    low: 'default',
    medium: 'info',
    high: 'warning',
    urgent: 'danger',
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">SLA Policies</h1>
        <p className="text-sm text-gray-500 mt-1">Define response and resolution time targets by priority</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="text-left py-3 px-4 font-medium text-gray-500">Priority</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">Response Time (min)</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">Resolution Time (min)</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">Status</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody>
            {policies.map((policy) => (
              <tr key={policy.id} className="border-b border-gray-100">
                <td className="py-3 px-4">
                  <Badge variant={priorityColors[policy.priority]}>{policy.priority}</Badge>
                </td>
                <td className="py-3 px-4">
                  {editing === policy.id ? (
                    <input
                      type="number"
                      value={form.responseTime}
                      onChange={(e) => setForm({ ...form, responseTime: parseInt(e.target.value) })}
                      className="w-24 border border-gray-300 rounded px-2 py-1 text-sm"
                    />
                  ) : (
                    <span className="text-gray-700">{policy.responseTime}</span>
                  )}
                </td>
                <td className="py-3 px-4">
                  {editing === policy.id ? (
                    <input
                      type="number"
                      value={form.resolutionTime}
                      onChange={(e) => setForm({ ...form, resolutionTime: parseInt(e.target.value) })}
                      className="w-24 border border-gray-300 rounded px-2 py-1 text-sm"
                    />
                  ) : (
                    <span className="text-gray-700">{policy.resolutionTime}</span>
                  )}
                </td>
                <td className="py-3 px-4">
                  <button
                    onClick={() => handleToggle(policy.id, policy.active)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      policy.active ? 'bg-indigo-600' : 'bg-gray-200'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        policy.active ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </td>
                <td className="py-3 px-4">
                  {editing === policy.id ? (
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => handleSave(policy.id)}>Save</Button>
                      <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
                    </div>
                  ) : (
                    <Button size="sm" variant="ghost" onClick={() => handleEdit(policy)}>Edit</Button>
                  )}
                </td>
              </tr>
            ))}
            {policies.length === 0 && (
              <tr>
                <td colSpan={5} className="py-8 text-center text-gray-400">No SLA policies configured</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
