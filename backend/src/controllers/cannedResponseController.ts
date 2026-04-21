import { Request, Response } from 'express';
import { CannedResponseService } from '../services';
import { AuthRequest } from '../types';
import { normalizeError } from '../utils/errors';

function paramId(req: Request): string {
  return req.params.id as string;
}

export class CannedResponseController {
  static async list(req: AuthRequest, res: Response): Promise<void> {
    try {
      const responses = await CannedResponseService.list(req.user!.id, req.user!.role);
      res.json({ data: responses });
    } catch (err) {
      const { message } = normalizeError(err, 'Failed to list canned responses');
      res.status(500).json({ error: message });
    }
  }

  static async create(req: AuthRequest, res: Response): Promise<void> {
    try {
      const response = await CannedResponseService.create({
        ...req.body,
        createdBy: req.user!.id,
      });
      res.status(201).json({ data: response });
    } catch (err) {
      const { message } = normalizeError(err, 'Failed to create canned response');
      const status = message.includes('already exists') ? 409 : 500;
      res.status(status).json({ error: message });
    }
  }

  static async update(req: Request, res: Response): Promise<void> {
    try {
      const response = await CannedResponseService.update(paramId(req), req.body);
      res.json({ data: response });
    } catch (err) {
      const { message, isCastError } = normalizeError(err, 'Failed to update canned response');
      const status = isCastError ? 400 : message === 'Canned response not found' ? 404 : message.includes('already exists') ? 409 : 500;
      res.status(status).json({ error: message });
    }
  }

  static async delete(req: Request, res: Response): Promise<void> {
    try {
      await CannedResponseService.delete(paramId(req));
      res.json({ data: { message: 'Canned response deleted successfully' } });
    } catch (err) {
      const { message, isCastError } = normalizeError(err, 'Failed to delete canned response');
      const status = isCastError ? 400 : message === 'Canned response not found' ? 404 : 500;
      res.status(status).json({ error: message });
    }
  }
}
