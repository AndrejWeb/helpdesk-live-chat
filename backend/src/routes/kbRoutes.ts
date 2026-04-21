import { Router, Request, Response, NextFunction } from 'express';
import { body } from 'express-validator';
import { KBController } from '../controllers';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { AuthRequest } from '../types';

const router = Router();

// Public routes
router.get('/categories', KBController.listCategories);
router.get('/articles', KBController.list);
router.get('/articles/:idOrSlug', KBController.getByIdOrSlug);

// Protected routes
router.post(
  '/articles',
  authenticate,
  (req: Request, res: Response, next: NextFunction) => authorize('admin', 'agent')(req as AuthRequest, res, next),
  [
    body('title').notEmpty().withMessage('Title is required'),
    body('content').notEmpty().withMessage('Content is required'),
    body('category').notEmpty().withMessage('Category is required'),
  ],
  validate,
  (req: unknown, res: unknown) => KBController.create(req as AuthRequest, res as Response)
);

router.put(
  '/articles/:id',
  authenticate,
  (req: Request, res: Response, next: NextFunction) => authorize('admin', 'agent')(req as AuthRequest, res, next),
  KBController.update
);

router.delete(
  '/articles/:id',
  authenticate,
  (req: Request, res: Response, next: NextFunction) => authorize('admin')(req as AuthRequest, res, next),
  KBController.delete
);

router.post(
  '/articles/:id/vote',
  authenticate,
  [body('helpful').isBoolean().withMessage('helpful must be a boolean')],
  validate,
  KBController.markHelpful
);

router.post(
  '/articles/:id/helpful',
  authenticate,
  [body('helpful').isBoolean().withMessage('helpful must be a boolean')],
  validate,
  KBController.markHelpful
);

export default router;
