import Ticket from '../models/Ticket';
import ChatSession from '../models/ChatSession';
import User from '../models/User';

function idString(value: unknown): string {
  if (typeof value === 'string') return value;
  if (value && typeof value === 'object') {
    const rec = value as Record<string, unknown>;
    const nestedId = rec._id ?? rec.id;
    if (typeof nestedId === 'string') return nestedId;
    if (nestedId && typeof nestedId === 'object') {
      const nested = nestedId as Record<string, unknown>;
      if (typeof nested.toHexString === 'function') return String(nested.toHexString());
      if (typeof nested.toString === 'function') {
        const nestedString = String(nested.toString());
        if (nestedString !== '[object Object]') return nestedString;
      }
    }
    if (typeof rec.toHexString === 'function') return String(rec.toHexString());
    if (typeof rec.toString === 'function') {
      const str = String(rec.toString());
      return str === '[object Object]' ? '' : str;
    }
  }
  return '';
}

function parseDate(value: unknown): Date | null {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  if (typeof value === 'string' || typeof value === 'number') {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }
  return null;
}

export class DashboardService {
  private static calculateAverageResponseTimeMinutes(
    tickets: Array<Record<string, unknown>>,
    responderId?: string
  ): number {
    const samples: number[] = [];

    for (const ticket of tickets) {
      const customerId = idString(ticket.customer);
      const createdAt = parseDate(ticket.createdAt);
      const rawMessages = Array.isArray(ticket.messages) ? ticket.messages : [];

      const messages = rawMessages
        .map((rawMessage) => {
          const message = rawMessage as Record<string, unknown>;
          return {
            senderId: idString(message.sender),
            type: String(message.type ?? 'reply'),
            createdAt: parseDate(message.createdAt),
          };
        })
        .filter((message) => message.createdAt !== null)
        .sort((a, b) => a.createdAt!.getTime() - b.createdAt!.getTime());

      if (messages.length === 0) continue;

      const firstCustomerMessageAt =
        messages.find((message) => message.senderId === customerId)?.createdAt ?? createdAt ?? messages[0].createdAt;
      if (!firstCustomerMessageAt) continue;

      const firstReply = messages.find((message) => {
        const isAfterCustomerMessage = message.createdAt!.getTime() >= firstCustomerMessageAt.getTime();
        if (!isAfterCustomerMessage || message.type !== 'reply' || message.senderId === customerId) return false;
        if (!responderId) return true;
        return message.senderId === responderId;
      });
      if (!firstReply?.createdAt) continue;

      const diffMinutes = Math.max(
        0,
        Math.round((firstReply.createdAt.getTime() - firstCustomerMessageAt.getTime()) / (60 * 1000))
      );
      samples.push(diffMinutes);
    }

    if (samples.length === 0) return 0;
    const total = samples.reduce((sum, value) => sum + value, 0);
    return Math.round((total / samples.length) * 100) / 100;
  }

  private static async getAverageResponseTimeMinutes(): Promise<number> {
    const tickets = await Ticket.find({ 'messages.1': { $exists: true } })
      .select('customer createdAt messages')
      .lean();
    return this.calculateAverageResponseTimeMinutes(tickets as Array<Record<string, unknown>>);
  }

  static async getStats(): Promise<Record<string, unknown>> {
    const [
      totalTickets,
      openTickets,
      unassignedTickets,
      inProgressTickets,
      resolvedTickets,
      closedTickets,
      urgentTickets,
      totalAgents,
      onlineAgents,
      activeChatSessions,
      waitingChatSessions,
      avgResponseTime,
    ] = await Promise.all([
      Ticket.countDocuments(),
      Ticket.countDocuments({ status: 'open' }),
      Ticket.countDocuments({
        $or: [{ assignedAgent: { $exists: false } }, { assignedAgent: null }],
      }),
      Ticket.countDocuments({ status: 'in_progress' }),
      Ticket.countDocuments({ status: 'resolved' }),
      Ticket.countDocuments({ status: 'closed' }),
      Ticket.countDocuments({ priority: 'urgent', status: { $nin: ['resolved', 'closed'] } }),
      User.countDocuments({ role: 'agent' }),
      User.countDocuments({ role: 'agent', isOnline: true }),
      ChatSession.countDocuments({ status: 'active' }),
      ChatSession.countDocuments({ status: 'waiting' }),
      this.getAverageResponseTimeMinutes(),
    ]);

    const csatResults = await Ticket.aggregate([
      { $match: { satisfactionRating: { $exists: true, $ne: null } } },
      { $group: { _id: null, avgRating: { $avg: '$satisfactionRating' }, count: { $sum: 1 } } },
    ]);

    const avgCSAT = csatResults.length > 0 ? Math.round(csatResults[0].avgRating * 100) / 100 : 0;
    const csatCount = csatResults.length > 0 ? csatResults[0].count : 0;
    const csatScore = csatCount > 0 ? Math.round((avgCSAT / 5) * 10000) / 100 : 0;

    const slaBreachedCount = await Ticket.countDocuments({
      slaBreached: true,
      status: { $nin: ['resolved', 'closed'] },
    });

    return {
      totalTickets,
      openTickets,
      unassignedTickets,
      inProgressTickets,
      resolvedTickets,
      closedTickets,
      urgentTickets,
      totalAgents,
      onlineAgents,
      activeChatSessions,
      waitingChatSessions,
      avgResponseTime,
      csatScore,
      avgCSAT,
      csatCount,
      slaBreachedCount,
    };
  }

  static async getAgentPerformance(): Promise<unknown[]> {
    const agents = await User.find({ role: 'agent' }).select('name email avatar').lean();
    const performance = await Promise.all(
      agents.map(async (agent) => {
        const agentId = agent._id;
        const [resolved, total, csatResult, activeChats, assignedTicketsWithMessages] = await Promise.all([
          Ticket.countDocuments({ assignedAgent: agentId, status: { $in: ['resolved', 'closed'] } }),
          Ticket.countDocuments({ assignedAgent: agentId }),
          Ticket.aggregate([
            { $match: { assignedAgent: agentId, satisfactionRating: { $exists: true, $ne: null } } },
            { $group: { _id: null, avgRating: { $avg: '$satisfactionRating' }, count: { $sum: 1 } } },
          ]),
          ChatSession.countDocuments({ agent: agentId, status: 'active' }),
          Ticket.find({ assignedAgent: agentId, 'messages.1': { $exists: true } })
            .select('customer createdAt messages')
            .lean(),
        ]);

        const avgCSAT = csatResult.length > 0 ? Math.round(csatResult[0].avgRating * 100) / 100 : 0;
        const csatCount = csatResult.length > 0 ? csatResult[0].count : 0;
        const csatScore = csatCount > 0 ? Math.round((avgCSAT / 5) * 10000) / 100 : 0;
        const avgResponseTime = this.calculateAverageResponseTimeMinutes(
          assignedTicketsWithMessages as Array<Record<string, unknown>>,
          String(agentId)
        );

        return {
          agent: { id: String(agent._id), name: agent.name, email: agent.email, avatar: agent.avatar },
          ticketsResolved: resolved,
          avgResponseTime,
          csatScore,
          activeChats,
          totalTickets: total,
          avgCSAT,
          csatCount,
        };
      })
    );

    return performance;
  }

  static async getTicketTrends(): Promise<unknown[]> {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const trends = await Ticket.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $project: { date: '$_id', count: 1, _id: 0 } },
    ]);

    return trends;
  }

  static async getCategoryDistribution(): Promise<unknown[]> {
    const distribution = await Ticket.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $project: { category: '$_id', count: 1, _id: 0 } },
    ]);

    return distribution;
  }
}
