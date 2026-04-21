import { useState, useCallback } from 'react';
import apiClient from '../api/client';
import type { DashboardStats, TicketTrend, CategoryDistribution, AgentPerformanceRow } from '../types';

function toNumber(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return 0;
}

function asObject(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
}

function normalizeStats(raw: unknown): DashboardStats {
  const stats = asObject(raw);
  const csatFromStats = stats.csatScore;
  const csatFallback = Math.round((toNumber(stats.avgCSAT) / 5) * 10000) / 100;

  return {
    openTickets: toNumber(stats.openTickets),
    unassignedTickets: toNumber(stats.unassignedTickets),
    avgResponseTime: toNumber(stats.avgResponseTime),
    csatScore: toNumber(csatFromStats ?? csatFallback),
    liveChatsWaiting: toNumber(stats.liveChatsWaiting ?? stats.waitingChatSessions),
  };
}

function normalizeTrends(raw: unknown): TicketTrend[] {
  if (!Array.isArray(raw)) return [];

  return raw.map((item) => {
    const trend = asObject(item);
    return {
      date: String(trend.date ?? ''),
      opened: toNumber(trend.opened ?? trend.count),
      resolved: toNumber(trend.resolved),
    };
  });
}

function normalizeCategories(raw: unknown): CategoryDistribution[] {
  if (!Array.isArray(raw)) return [];

  return raw.map((item) => {
    const category = asObject(item);
    return {
      name: String(category.name ?? category.category ?? 'Unknown'),
      value: toNumber(category.value ?? category.count),
    };
  });
}

function normalizeAgents(raw: unknown): AgentPerformanceRow[] {
  if (!Array.isArray(raw)) return [];

  return raw.map((item) => {
    const row = asObject(item);
    const agent = asObject(row.agent);
    const csatFallback = Math.round((toNumber(row.avgCSAT) / 5) * 10000) / 100;

    return {
      agent: {
        id: String(agent.id ?? agent._id ?? ''),
        name: String(agent.name ?? 'Unknown'),
        email: String(agent.email ?? ''),
        role: 'agent',
        avatar: typeof agent.avatar === 'string' ? agent.avatar : undefined,
        createdAt: '',
      },
      ticketsResolved: toNumber(row.ticketsResolved),
      avgResponseTime: toNumber(row.avgResponseTime),
      csatScore: toNumber(row.csatScore ?? csatFallback),
      activeChats: toNumber(row.activeChats),
    };
  });
}

export function useDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [trends, setTrends] = useState<TicketTrend[]>([]);
  const [categories, setCategories] = useState<CategoryDistribution[]>([]);
  const [agents, setAgents] = useState<AgentPerformanceRow[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [sRes, tRes, cRes, aRes] = await Promise.all([
        apiClient.get<DashboardStats>('/dashboard/stats'),
        apiClient.get<TicketTrend[]>('/dashboard/ticket-trends'),
        apiClient.get<CategoryDistribution[]>('/dashboard/category-distribution'),
        apiClient.get<AgentPerformanceRow[]>('/dashboard/agent-performance'),
      ]);
      setStats(normalizeStats(sRes.data));
      setTrends(normalizeTrends(tRes.data));
      setCategories(normalizeCategories(cRes.data));
      setAgents(normalizeAgents(aRes.data));
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  return { stats, trends, categories, agents, loading, fetchDashboard };
}
