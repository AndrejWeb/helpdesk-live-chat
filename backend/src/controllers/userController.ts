import { Request, Response } from 'express';
import { UserService } from '../services';
import { normalizeError } from '../utils/errors';

function paramId(req: Request): string {
  return req.params.id as string;
}

export class UserController {
  static async list(req: Request, res: Response): Promise<void> {
    try {
      const { page, limit, role, includeUserId } = req.query;
      const result = await UserService.list(
        page ? parseInt(page as string, 10) : undefined,
        limit ? parseInt(limit as string, 10) : undefined,
        {
          role: role as string | undefined,
          includeUserId: includeUserId as string | undefined,
        }
      );
      res.json({
        data: result.users,
        meta: {
          page: result.page,
          limit: result.limit,
          total: result.total,
          totalPages: Math.ceil(result.total / result.limit),
        },
      });
    } catch (err) {
      const { message } = normalizeError(err, 'Failed to list users');
      res.status(500).json({ error: message });
    }
  }

  static async changeRole(req: Request, res: Response): Promise<void> {
    try {
      const { role } = req.body;
      const user = await UserService.changeRole(paramId(req), role);
      res.json({ data: user });
    } catch (err) {
      const { message, isCastError } = normalizeError(err, 'Failed to change role');
      const status = isCastError ? 400 : message === 'User not found' ? 404 : message === 'Invalid role' ? 400 : 500;
      res.status(status).json({ error: message });
    }
  }
}
