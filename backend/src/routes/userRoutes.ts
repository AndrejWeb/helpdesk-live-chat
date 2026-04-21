import { Router, Response, Request, NextFunction } from 'express';
import { body } from 'express-validator';
import { UserController } from '../controllers';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { AuthRequest } from '../types';

const router = Router();

router.use(authenticate);

// GET /api/users — agents need this to populate assignee dropdowns
router.get(
  '/',
  (req: Request, res: Response, next: NextFunction) => authorize('admin', 'agent')(req as AuthRequest, res, next),
  UserController.list
);

// Role management is admin-only
router.put(
  '/:id/role',
  (req: Request, res: Response, next: NextFunction) => authorize('admin')(req as AuthRequest, res, next),
  [body('role').isIn(['admin', 'agent', 'customer']).withMessage('Valid role is required')],
  validate,
  UserController.changeRole
);

export default router;
