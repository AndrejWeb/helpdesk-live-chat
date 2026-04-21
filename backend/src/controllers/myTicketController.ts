import { Request, Response } from 'express';
import { TicketService } from '../services';
import { AuthRequest } from '../types';
import { normalizeError } from '../utils/errors';

function paramId(req: Request): string {
  return req.params.id as string;
}

export class MyTicketController {
  static async list(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { page, limit } = req.query;
      const result = await TicketService.getCustomerTickets(
        req.user!.id,
        page ? parseInt(page as string, 10) : undefined,
        limit ? parseInt(limit as string, 10) : undefined
      );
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

  static async create(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { subject, description, priority, category } = req.body;
      const ticket = await TicketService.create({
        subject,
        description,
        priority,
        category,
        customer: req.user!.id,
        channel: 'web',
      });
      res.status(201).json({ data: ticket });
    } catch (err) {
      const { message } = normalizeError(err, 'Failed to create ticket');
      res.status(500).json({ error: message });
    }
  }

  static async getById(req: AuthRequest, res: Response): Promise<void> {
    try {
      const ticket = await TicketService.getById(paramId(req));
      if (String(ticket.customer._id || ticket.customer) !== req.user!.id) {
        res.status(403).json({ error: 'Not authorized to view this ticket' });
        return;
      }
      const ticketData = JSON.parse(JSON.stringify(ticket));
      ticketData.messages = (ticketData.messages || []).filter(
        (m: { type?: string; isInternal?: boolean }) => m.type !== 'internal_note' && !m.isInternal
      );
      res.json({ data: ticketData });
    } catch (err) {
      const { message, isCastError } = normalizeError(err, 'Failed to get ticket');
      const status = isCastError ? 400 : message === 'Ticket not found' ? 404 : 500;
      res.status(status).json({ error: message });
    }
  }

  static async addMessage(req: AuthRequest, res: Response): Promise<void> {
    try {
      const ticket = await TicketService.getById(paramId(req));
      if (String(ticket.customer._id || ticket.customer) !== req.user!.id) {
        res.status(403).json({ error: 'Not authorized' });
        return;
      }
      const { content } = req.body;
      const updated = await TicketService.addMessage(paramId(req), {
        sender: req.user!.id,
        content,
        type: 'reply',
      });
      const updatedData = JSON.parse(JSON.stringify(updated));
      updatedData.messages = (updatedData.messages || []).filter(
        (m: { type?: string }) => m.type !== 'internal_note'
      );
      res.status(201).json({ data: updatedData });
    } catch (err) {
      const { message, isCastError } = normalizeError(err, 'Failed to add message');
      const status = isCastError ? 400 : message === 'Ticket not found' ? 404 : 500;
      res.status(status).json({ error: message });
    }
  }

  static async rate(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { rating, comment } = req.body;
      const ticket = await TicketService.rate(paramId(req), req.user!.id, rating, comment);
      const ticketData = JSON.parse(JSON.stringify(ticket));
      ticketData.messages = (ticketData.messages || []).filter(
        (m: { type?: string }) => m.type !== 'internal_note'
      );
      res.json({ data: ticketData });
    } catch (err) {
      const { message, isCastError } = normalizeError(err, 'Failed to rate ticket');
      const status = isCastError ? 400 : message.includes('not found') ? 404 : message.includes('Not authorized') ? 403 : 400;
      res.status(status).json({ error: message });
    }
  }
}
