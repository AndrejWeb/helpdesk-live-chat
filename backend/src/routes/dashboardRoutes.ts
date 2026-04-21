import { Router, Response } from 'express';
import { DashboardController } from '../controllers';
import { authenticate, authorize } from '../middleware/auth';
import { AuthRequest } from '../types';

const router = Router();

router.use(authenticate);
router.use((req, res, next) => authorize('admin', 'agent')(req as AuthRequest, res as Response, next));

router.get('/stats', DashboardController.getStats);
router.get('/agent-performance', DashboardController.getAgentPerformance);
router.get('/ticket-trends', DashboardController.getTicketTrends);
router.get('/category-distribution', DashboardController.getCategoryDistribution);

export default router;
