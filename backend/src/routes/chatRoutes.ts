import { Router, Response } from 'express';
import { ChatController } from '../controllers';
import { authenticate, authorize } from '../middleware/auth';
import { AuthRequest } from '../types';

const router = Router();

router.use(authenticate);

router.get(
  '/sessions',
  (req, res, next) => authorize('admin', 'agent')(req as AuthRequest, res as Response, next),
  (req, res) => ChatController.getSessions(req as AuthRequest, res as Response)
);
router.get('/sessions/:id', (req, res) => ChatController.getById(req as AuthRequest, res as Response));
router.get(
  '/queue',
  (req, res, next) => authorize('admin', 'agent')(req as AuthRequest, res as Response, next),
  ChatController.getQueue
);

export default router;
