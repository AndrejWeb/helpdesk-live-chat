import { Router, Response } from 'express';
import { body } from 'express-validator';
import { TicketController } from '../controllers';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { AuthRequest } from '../types';

const router = Router();

router.use(authenticate);
router.use((req, res, next) => authorize('admin', 'agent')(req as AuthRequest, res as Response, next));

router.get('/', TicketController.list);

router.post(
  '/',
  [
    body('subject').notEmpty().withMessage('Subject is required'),
    body('description').notEmpty().withMessage('Description is required'),
    body('customer').notEmpty().withMessage('Customer is required'),
  ],
  validate,
  (req: unknown, res: unknown) => TicketController.create(req as AuthRequest, res as Response)
);

router.get('/:id', TicketController.getById);

router.put('/:id', TicketController.update);
router.patch('/:id', TicketController.update);

router.delete(
  '/:id',
  (req, res, next) => authorize('admin')(req as AuthRequest, res as Response, next),
  TicketController.delete
);

router.post(
  '/:id/messages',
  [body('content').notEmpty().withMessage('Content is required')],
  validate,
  (req: unknown, res: unknown) => TicketController.addMessage(req as AuthRequest, res as Response)
);

router.put(
  '/:id/assign',
  [body('agentId').notEmpty().withMessage('Agent ID is required')],
  validate,
  TicketController.assign
);

router.put('/:id/close', TicketController.close);

router.post(
  '/:id/rate',
  [body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5')],
  validate,
  (req: unknown, res: unknown) => TicketController.rate(req as AuthRequest, res as Response)
);

export default router;
