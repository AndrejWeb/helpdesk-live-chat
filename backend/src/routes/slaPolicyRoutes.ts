import { Router, Request, Response, NextFunction } from 'express';
import { body } from 'express-validator';
import { SLAPolicyController } from '../controllers';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { AuthRequest } from '../types';

const router = Router();

router.use(authenticate);

router.get(
  '/',
  (req: Request, res: Response, next: NextFunction) => authorize('admin', 'agent')(req as AuthRequest, res, next),
  SLAPolicyController.list
);

router.post(
  '/',
  (req: Request, res: Response, next: NextFunction) => authorize('admin')(req as AuthRequest, res, next),
  [
    body('name').notEmpty().withMessage('Name is required'),
    body('priority').isIn(['low', 'medium', 'high', 'urgent']).withMessage('Valid priority is required'),
    body('responseTime').isNumeric().withMessage('Response time must be a number'),
    body('resolutionTime').isNumeric().withMessage('Resolution time must be a number'),
  ],
  validate,
  SLAPolicyController.create
);

router.put(
  '/:id',
  (req: Request, res: Response, next: NextFunction) => authorize('admin')(req as AuthRequest, res, next),
  SLAPolicyController.update
);

router.delete(
  '/:id',
  (req: Request, res: Response, next: NextFunction) => authorize('admin')(req as AuthRequest, res, next),
  SLAPolicyController.delete
);

export default router;
