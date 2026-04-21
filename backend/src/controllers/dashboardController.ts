import { Request, Response } from 'express';
import { DashboardService } from '../services';
import { normalizeError } from '../utils/errors';

export class DashboardController {
  static async getStats(_req: Request, res: Response): Promise<void> {
    try {
      const stats = await DashboardService.getStats();
      res.json({ data: stats });
    } catch (err) {
      const { message } = normalizeError(err, 'Failed to get stats');
      res.status(500).json({ error: message });
    }
  }

  static async getAgentPerformance(_req: Request, res: Response): Promise<void> {
    try {
      const performance = await DashboardService.getAgentPerformance();
      res.json({ data: performance });
    } catch (err) {
      const { message } = normalizeError(err, 'Failed to get agent performance');
      res.status(500).json({ error: message });
    }
  }

  static async getTicketTrends(_req: Request, res: Response): Promise<void> {
    try {
      const trends = await DashboardService.getTicketTrends();
      res.json({ data: trends });
    } catch (err) {
      const { message } = normalizeError(err, 'Failed to get ticket trends');
      res.status(500).json({ error: message });
    }
  }

  static async getCategoryDistribution(_req: Request, res: Response): Promise<void> {
    try {
      const distribution = await DashboardService.getCategoryDistribution();
      res.json({ data: distribution });
    } catch (err) {
      const { message } = normalizeError(err, 'Failed to get category distribution');
      res.status(500).json({ error: message });
    }
  }
}
