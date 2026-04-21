import { Router, Response } from 'express';
import { body } from 'express-validator';
import { MyTicketController } from '../controllers';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { AuthRequest } from '../types';

const router = Router();

router.use(authenticate);
router.use((req, res, next) => authorize('customer')(req as AuthRequest, res as Response, next));

router.get('/', (req, res) => MyTicketController.list(req as AuthRequest, res as Response));

router.post(
  '/',
  [
    body('subject').notEmpty().withMessage('Subject is required'),
    body('description').notEmpty().withMessage('Description is required'),
  ],
  validate,
  (req: unknown, res: unknown) => MyTicketController.create(req as AuthRequest, res as Response)
);

router.get('/:id', (req, res) => MyTicketController.getById(req as AuthRequest, res as Response));

router.post(
  '/:id/messages',
  [body('content').notEmpty().withMessage('Content is required')],
  validate,
  (req: unknown, res: unknown) => MyTicketController.addMessage(req as AuthRequest, res as Response)
);

router.post(
  '/:id/rate',
  [body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5')],
  validate,
  (req: unknown, res: unknown) => MyTicketController.rate(req as AuthRequest, res as Response)
);

export default router;
