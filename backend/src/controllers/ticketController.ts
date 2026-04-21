import { Request, Response } from 'express';
import { TicketService } from '../services';
import { AuthRequest } from '../types';
import { normalizeError } from '../utils/errors';

function paramId(req: Request): string {
  return req.params.id as string;
}

export class TicketController {
  static async list(req: Request, res: Response): Promise<void> {
    try {
      const { page, limit, search, status, priority, category, assignedAgent, customer } = req.query;
      const result = await TicketService.list({
        page: page ? parseInt(page as string, 10) : undefined,
        limit: limit ? parseInt(limit as string, 10) : undefined,
        search: search as string,
        status: status as string,
        priority: priority as string,
        category: category as string,
        assignedAgent: assignedAgent as string,
        customer: customer as string,
      });
      res.json({
        data: result.tickets,
        meta: {
          page: result.page,
          limit: result.limit,
          total: result.total,
          totalPages: Math.ceil(result.total / result.limit),
        },
      });
    } catch (err) {
      const { message } = normalizeError(err, 'Failed to list tickets');
      res.status(500).json({ error: message });
    }
  }

  static async getById(req: Request, res: Response): Promise<void> {
    try {
      const ticket = await TicketService.getById(paramId(req));
      res.json({ data: ticket });
    } catch (err) {
      const { message, isCastError } = normalizeError(err, 'Failed to get ticket');
      const status = isCastError ? 400 : message === 'Ticket not found' ? 404 : 500;
      res.status(status).json({ error: message });
    }
  }

  static async create(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { subject, description, priority, category, channel, department, tags, customer } = req.body;
      const customerId = customer || req.user!.id;
      const ticket = await TicketService.create({
        subject,
        description,
        priority,
        category,
        channel,
        department,
        tags,
        customer: customerId,
      });
      res.status(201).json({ data: ticket });
    } catch (err) {
      const { message } = normalizeError(err, 'Failed to create ticket');
      res.status(500).json({ error: message });
    }
  }

  static async update(req: Request, res: Response): Promise<void> {
    try {
      const ticket = await TicketService.update(paramId(req), req.body);
      res.json({ data: ticket });
    } catch (err) {
      const { message, isCastError } = normalizeError(err, 'Failed to update ticket');
      const status = isCastError ? 400 : message === 'Ticket not found' ? 404 : 500;
      res.status(status).json({ error: message });
    }
  }

  static async delete(req: Request, res: Response): Promise<void> {
    try {
      await TicketService.delete(paramId(req));
      res.json({ data: { message: 'Ticket deleted successfully' } });
    } catch (err) {
      const { message, isCastError } = normalizeError(err, 'Failed to delete ticket');
      const status = isCastError ? 400 : message === 'Ticket not found' ? 404 : 500;
      res.status(status).json({ error: message });
    }
  }

  static async addMessage(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { content, type, isInternal, attachments } = req.body;
      const resolvedType = type ?? (isInternal ? 'internal_note' : 'reply');
      const ticket = await TicketService.addMessage(paramId(req), {
        sender: req.user!.id,
        content,
        type: resolvedType,
        attachments,
      });
      res.status(201).json({ data: ticket });
    } catch (err) {
      const { message, isCastError } = normalizeError(err, 'Failed to add message');
      const status = isCastError ? 400 : message === 'Ticket not found' ? 404 : 500;
      res.status(status).json({ error: message });
    }
  }

  static async assign(req: Request, res: Response): Promise<void> {
    try {
      const { agentId } = req.body;
      const ticket = await TicketService.assign(paramId(req), agentId);
      res.json({ data: ticket });
    } catch (err) {
      const { message, isCastError } = normalizeError(err, 'Failed to assign ticket');
      const status = isCastError ? 400 : message === 'Ticket not found' ? 404 : 500;
      res.status(status).json({ error: message });
    }
  }

  static async close(req: Request, res: Response): Promise<void> {
    try {
      const ticket = await TicketService.close(paramId(req));
      res.json({ data: ticket });
    } catch (err) {
      const { message, isCastError } = normalizeError(err, 'Failed to close ticket');
      const status = isCastError ? 400 : message === 'Ticket not found' ? 404 : 500;
      res.status(status).json({ error: message });
    }
  }

  static async rate(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { rating, comment } = req.body;
      const ticket = await TicketService.rate(paramId(req), req.user!.id, rating, comment);
      res.json({ data: ticket });
    } catch (err) {
      const { message, isCastError } = normalizeError(err, 'Failed to rate ticket');
      const status = isCastError ? 400 : message.includes('not found') ? 404 : message.includes('Not authorized') ? 403 : 400;
      res.status(status).json({ error: message });
    }
  }
}
