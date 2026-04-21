import { Router, Request, Response, NextFunction } from 'express';
import { body } from 'express-validator';
import { CannedResponseController } from '../controllers';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { AuthRequest } from '../types';

const router = Router();

router.use(authenticate);

router.get(
  '/',
  (req: Request, res: Response, next: NextFunction) => authorize('admin', 'agent')(req as AuthRequest, res, next),
  (req: Request, res: Response) => CannedResponseController.list(req as AuthRequest, res)
);

router.post(
  '/',
  (req: Request, res: Response, next: NextFunction) => authorize('admin', 'agent')(req as AuthRequest, res, next),
  [
    body('title').notEmpty().withMessage('Title is required'),
    body('content').notEmpty().withMessage('Content is required'),
    body('category').notEmpty().withMessage('Category is required'),
    body('shortcut').notEmpty().withMessage('Shortcut is required'),
  ],
  validate,
  (req: unknown, res: unknown) => CannedResponseController.create(req as AuthRequest, res as Response)
);

router.put(
  '/:id',
  (req: Request, res: Response, next: NextFunction) => authorize('admin', 'agent')(req as AuthRequest, res, next),
  CannedResponseController.update
);

router.delete(
  '/:id',
  (req: Request, res: Response, next: NextFunction) => authorize('admin')(req as AuthRequest, res, next),
  CannedResponseController.delete
);

export default router;
