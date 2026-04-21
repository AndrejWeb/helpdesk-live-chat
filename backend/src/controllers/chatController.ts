import { Request, Response } from 'express';
import { ChatService } from '../services';
import { AuthRequest } from '../types';
import { normalizeError } from '../utils/errors';

function paramId(req: Request): string {
  return req.params.id as string;
}

export class ChatController {
  static async getSessions(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { status } = req.query;
      const sessions = await ChatService.getAgentSessions(req.user!.id, req.user!.role, status as string);
      res.json({ data: sessions });
    } catch (err) {
      const { message } = normalizeError(err, 'Failed to get sessions');
      res.status(500).json({ error: message });
    }
  }

  static async getById(req: AuthRequest, res: Response): Promise<void> {
    try {
      const session = await ChatService.getByIdForUser(paramId(req), req.user!.id, req.user!.role);
      res.json({ data: session });
    } catch (err) {
      const { message, isCastError } = normalizeError(err, 'Failed to get session');
      const status = isCastError ? 400 : message === 'Chat session not found' ? 404 : message === 'Not authorized' ? 403 : 500;
      res.status(status).json({ error: message });
    }
  }

  static async getQueue(_req: Request, res: Response): Promise<void> {
    try {
      const count = await ChatService.getQueueCount();
      res.json({ data: { waitingCount: count } });
    } catch (err) {
      const { message } = normalizeError(err, 'Failed to get queue count');
      res.status(500).json({ error: message });
    }
  }
}
