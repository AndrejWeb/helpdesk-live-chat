import { Request, Response } from 'express';
import { SLAPolicyService } from '../services';
import { normalizeError } from '../utils/errors';

function paramId(req: Request): string {
  return req.params.id as string;
}

export class SLAPolicyController {
  static async list(_req: Request, res: Response): Promise<void> {
    try {
      const policies = await SLAPolicyService.list();
      res.json({ data: policies });
    } catch (err) {
      const { message } = normalizeError(err, 'Failed to list SLA policies');
      res.status(500).json({ error: message });
    }
  }

  static async create(req: Request, res: Response): Promise<void> {
    try {
      const policy = await SLAPolicyService.create(req.body);
      res.status(201).json({ data: policy });
    } catch (err) {
      const { message } = normalizeError(err, 'Failed to create SLA policy');
      const status = message.includes('already exists') ? 409 : 500;
      res.status(status).json({ error: message });
    }
  }

  static async update(req: Request, res: Response): Promise<void> {
    try {
      const policy = await SLAPolicyService.update(paramId(req), req.body);
      res.json({ data: policy });
    } catch (err) {
      const { message, isCastError } = normalizeError(err, 'Failed to update SLA policy');
      const status = isCastError ? 400 : message === 'SLA policy not found' ? 404 : 500;
      res.status(status).json({ error: message });
    }
  }

  static async delete(req: Request, res: Response): Promise<void> {
    try {
      await SLAPolicyService.delete(paramId(req));
      res.json({ data: { message: 'SLA policy deleted successfully' } });
    } catch (err) {
      const { message, isCastError } = normalizeError(err, 'Failed to delete SLA policy');
      const status = isCastError ? 400 : message === 'SLA policy not found' ? 404 : 500;
      res.status(status).json({ error: message });
    }
  }
}
