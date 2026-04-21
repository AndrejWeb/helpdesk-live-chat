import Ticket from '../models/Ticket';
import SLAPolicy from '../models/SLAPolicy';
import { ITicket } from '../types';
import mongoose from 'mongoose';

export class TicketService {
  static async list(filters: {
    status?: string;
    priority?: string;
    category?: string;
    assignedAgent?: string;
    customer?: string;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<{ tickets: ITicket[]; total: number; page: number; limit: number }> {
    const { page = 1, limit = 10, search, ...filterParams } = filters;
    const query: Record<string, unknown> = {};

    if (filterParams.status) query.status = filterParams.status;
    if (filterParams.priority) query.priority = filterParams.priority;
    if (filterParams.category) query.category = filterParams.category;
    if (filterParams.assignedAgent) query.assignedAgent = filterParams.assignedAgent;
    if (filterParams.customer) query.customer = filterParams.customer;

    if (search) {
      query.$or = [
        { subject: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { ticketNumber: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (page - 1) * limit;
    const [tickets, total] = await Promise.all([
      Ticket.find(query)
        .populate('customer', 'name email avatar')
        .populate('assignedAgent', 'name email avatar')
        .populate('messages.sender', 'name email avatar role')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean() as unknown as Promise<ITicket[]>,
      Ticket.countDocuments(query),
    ]);

    return { tickets, total, page, limit };
  }

  static async getById(id: string): Promise<ITicket> {
    const ticket = await Ticket.findById(id)
      .populate('customer', 'name email avatar')
      .populate('assignedAgent', 'name email avatar')
      .populate('messages.sender', 'name email avatar role');
    if (!ticket) throw new Error('Ticket not found');
    return ticket;
  }

  static async create(data: {
    subject: string;
    description: string;
    priority?: string;
    category?: string;
    channel?: string;
    customer: string;
    department?: string;
    tags?: string[];
  }): Promise<ITicket> {
    const slaPolicy = await SLAPolicy.findOne({
      priority: data.priority || 'medium',
      isActive: true,
    });

    let slaDeadline: Date | undefined;
    if (slaPolicy) {
      slaDeadline = new Date(Date.now() + slaPolicy.resolutionTime * 60 * 1000);
    }

    const ticket = await Ticket.create({
      ...data,
      slaDeadline,
      messages: [
        {
          sender: new mongoose.Types.ObjectId(data.customer),
          content: data.description,
          type: 'reply',
          attachments: [],
        },
      ],
    });

    return ticket.populate([
      { path: 'customer', select: 'name email avatar' },
      { path: 'messages.sender', select: 'name email avatar role' },
    ]);
  }

  static async update(
    id: string,
    data: Partial<{
      subject: string;
      description: string;
      status: string;
      priority: string;
      category: string;
      assignedAgent: string;
      department: string;
      tags: string[];
    }>
  ): Promise<ITicket> {
    const ticket = await Ticket.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true })
      .populate('customer', 'name email avatar')
      .populate('assignedAgent', 'name email avatar')
      .populate('messages.sender', 'name email avatar role');
    if (!ticket) throw new Error('Ticket not found');
    return ticket;
  }

  static async delete(id: string): Promise<void> {
    const ticket = await Ticket.findByIdAndDelete(id);
    if (!ticket) throw new Error('Ticket not found');
  }

  static async addMessage(
    ticketId: string,
    data: { sender: string; content: string; type?: string; attachments?: string[] }
  ): Promise<ITicket> {
    const ticket = await Ticket.findById(ticketId);
    if (!ticket) throw new Error('Ticket not found');

    ticket.messages.push({
      sender: new mongoose.Types.ObjectId(data.sender),
      content: data.content,
      type: (data.type as 'reply' | 'internal_note' | 'system') || 'reply',
      attachments: data.attachments || [],
      createdAt: new Date(),
    });

    await ticket.save();
    return ticket.populate([
      { path: 'customer', select: 'name email avatar' },
      { path: 'assignedAgent', select: 'name email avatar' },
      { path: 'messages.sender', select: 'name email avatar role' },
    ]);
  }

  static async assign(ticketId: string, agentId: string): Promise<ITicket> {
    const ticket = await Ticket.findByIdAndUpdate(
      ticketId,
      { $set: { assignedAgent: agentId, status: 'in_progress' } },
      { new: true }
    )
      .populate('customer', 'name email avatar')
      .populate('assignedAgent', 'name email avatar');
    if (!ticket) throw new Error('Ticket not found');
    return ticket;
  }

  static async close(ticketId: string): Promise<ITicket> {
    const ticket = await Ticket.findByIdAndUpdate(
      ticketId,
      { $set: { status: 'closed' } },
      { new: true }
    )
      .populate('customer', 'name email avatar')
      .populate('assignedAgent', 'name email avatar');
    if (!ticket) throw new Error('Ticket not found');
    return ticket;
  }

  static async rate(
    ticketId: string,
    customerId: string,
    rating: number,
    comment?: string
  ): Promise<ITicket> {
    const ticket = await Ticket.findById(ticketId);
    if (!ticket) throw new Error('Ticket not found');
    if (String(ticket.customer) !== customerId) throw new Error('Not authorized');
    if (!['resolved', 'closed'].includes(ticket.status)) {
      throw new Error('Can only rate resolved or closed tickets');
    }

    ticket.satisfactionRating = rating;
    if (comment) ticket.satisfactionComment = comment;
    await ticket.save();

    return ticket.populate([
      { path: 'customer', select: 'name email avatar' },
      { path: 'assignedAgent', select: 'name email avatar' },
    ]);
  }

  static async getCustomerTickets(
    customerId: string,
    page = 1,
    limit = 10
  ): Promise<{ tickets: ITicket[]; total: number; page: number; limit: number }> {
    const skip = (page - 1) * limit;
    const [tickets, total] = await Promise.all([
      Ticket.find({ customer: customerId })
        .populate('assignedAgent', 'name email avatar')
        .populate('messages.sender', 'name email avatar role')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean() as unknown as Promise<ITicket[]>,
      Ticket.countDocuments({ customer: customerId }),
    ]);
    return { tickets, total, page, limit };
  }
}
