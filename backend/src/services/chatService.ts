import ChatSession from '../models/ChatSession';
import { IChatSession } from '../types';
import mongoose from 'mongoose';

function objectIdToString(value: unknown): string {
  if (value && typeof value === 'object' && '_id' in (value as Record<string, unknown>)) {
    return String((value as { _id: unknown })._id);
  }
  return String(value);
}

export class ChatService {
  private static isPrivilegedRole(role: string): boolean {
    return role === 'admin' || role === 'agent';
  }

  private static canAccessSession(session: IChatSession, userId: string, role: string): boolean {
    if (role === 'admin') return true;
    if (role === 'agent') {
      return Boolean(session.agent) && objectIdToString(session.agent) === userId;
    }
    if (role === 'customer') {
      return objectIdToString(session.customer) === userId;
    }
    return false;
  }

  private static canSendSessionMessage(session: IChatSession, userId: string, role: string): boolean {
    if (role === 'admin') return true;
    if (role === 'agent') {
      return Boolean(session.agent) && objectIdToString(session.agent) === userId;
    }
    return objectIdToString(session.customer) === userId;
  }

  static async getAgentSessions(
    agentId: string,
    role: string,
    status?: string
  ): Promise<IChatSession[]> {
    const query: Record<string, unknown> = {};

    if (role !== 'admin') {
      if (status === 'waiting') {
        query.status = 'waiting';
      } else {
        query.agent = agentId;
      }
    }
    if (status && query.status !== 'waiting') {
      query.status = status;
    }

    return ChatSession.find(query)
      .populate('customer', 'name email avatar')
      .populate('agent', 'name email avatar')
      .populate('messages.sender', 'name email avatar role')
      .sort({ updatedAt: -1 })
      .lean() as unknown as Promise<IChatSession[]>;
  }

  static async getByIdForUser(id: string, userId: string, role: string): Promise<IChatSession> {
    const session = await ChatSession.findById(id)
      .populate('customer', 'name email avatar')
      .populate('agent', 'name email avatar')
      .populate('messages.sender', 'name email avatar role');
    if (!session) throw new Error('Chat session not found');
    if (!this.canAccessSession(session as unknown as IChatSession, userId, role)) {
      throw new Error('Not authorized');
    }
    return session;
  }

  static async getQueueCount(): Promise<number> {
    return ChatSession.countDocuments({ status: 'waiting' });
  }

  static async startSession(customerId: string, department?: string): Promise<IChatSession> {
    const openSessions = await ChatSession.find({
      customer: customerId,
      status: { $in: ['waiting', 'active'] },
    }).sort({ updatedAt: -1 });

    if (openSessions.length > 0) {
      const primarySession = openSessions.find((session) => session.status === 'active') ?? openSessions[0];

      const duplicateWaitingIds = openSessions
        .filter((session) => String(session._id) !== String(primarySession._id) && session.status === 'waiting')
        .map((session) => session._id);

      if (duplicateWaitingIds.length > 0) {
        await ChatSession.updateMany(
          { _id: { $in: duplicateWaitingIds } },
          { $set: { status: 'closed', endedAt: new Date() } }
        );
      }

      return primarySession.populate([
        { path: 'customer', select: 'name email avatar' },
        { path: 'agent', select: 'name email avatar' },
        { path: 'messages.sender', select: 'name email avatar role' },
      ]);
    }

    const session = await ChatSession.create({
      customer: customerId,
      status: 'waiting',
      department,
      messages: [
        {
          sender: new mongoose.Types.ObjectId(customerId),
          content: 'Chat started',
          type: 'system',
        },
      ],
      startedAt: new Date(),
    });

    return session.populate([
      { path: 'customer', select: 'name email avatar' },
      { path: 'messages.sender', select: 'name email avatar role' },
    ]);
  }

  static async joinSession(sessionId: string, agentId: string, role: string): Promise<IChatSession> {
    if (!this.isPrivilegedRole(role)) {
      throw new Error('Not authorized');
    }

    const session = await ChatSession.findById(sessionId);
    if (!session) throw new Error('Chat session not found');
    if (session.status !== 'waiting') throw new Error('Chat session is not in waiting status');

    session.agent = new mongoose.Types.ObjectId(agentId);
    session.status = 'active';
    session.messages.push({
      sender: new mongoose.Types.ObjectId(agentId),
      content: 'Agent joined the chat',
      type: 'system',
      createdAt: new Date(),
    });

    await session.save();
    return session.populate([
      { path: 'customer', select: 'name email avatar' },
      { path: 'agent', select: 'name email avatar' },
      { path: 'messages.sender', select: 'name email avatar role' },
    ]);
  }

  static async addMessage(
    sessionId: string,
    senderId: string,
    senderRole: string,
    content: string,
    type: 'text' | 'system' | 'canned' = 'text'
  ): Promise<IChatSession> {
    const session = await ChatSession.findById(sessionId);
    if (!session) throw new Error('Chat session not found');
    if (session.status === 'closed') throw new Error('Chat session is closed');
    if (!this.canSendSessionMessage(session as unknown as IChatSession, senderId, senderRole)) {
      throw new Error('Not authorized');
    }

    session.messages.push({
      sender: new mongoose.Types.ObjectId(senderId),
      content,
      type,
      createdAt: new Date(),
    });

    await session.save();
    return session.populate([
      { path: 'customer', select: 'name email avatar' },
      { path: 'agent', select: 'name email avatar' },
      { path: 'messages.sender', select: 'name email avatar role' },
    ]);
  }

  static async endSession(sessionId: string, actorId: string, actorRole: string): Promise<IChatSession> {
    const session = await ChatSession.findById(sessionId);
    if (!session) throw new Error('Chat session not found');
    if (!this.canSendSessionMessage(session as unknown as IChatSession, actorId, actorRole)) {
      throw new Error('Not authorized');
    }

    session.status = 'closed';
    session.endedAt = new Date();
    session.messages.push({
      sender: new mongoose.Types.ObjectId(actorId),
      content: 'Chat ended',
      type: 'system',
      createdAt: new Date(),
    });

    await session.save();
    return session.populate([
      { path: 'customer', select: 'name email avatar' },
      { path: 'agent', select: 'name email avatar' },
      { path: 'messages.sender', select: 'name email avatar role' },
    ]);
  }

  static async rateSession(
    sessionId: string,
    rating: number,
    comment?: string
  ): Promise<IChatSession> {
    const session = await ChatSession.findByIdAndUpdate(
      sessionId,
      { $set: { rating, ratingComment: comment } },
      { new: true }
    )
      .populate('customer', 'name email avatar')
      .populate('agent', 'name email avatar');
    if (!session) throw new Error('Chat session not found');
    return session;
  }
}
