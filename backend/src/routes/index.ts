import { Router } from 'express';
import authRoutes from './authRoutes';
import ticketRoutes from './ticketRoutes';
import myTicketRoutes from './myTicketRoutes';
import kbRoutes from './kbRoutes';
import chatRoutes from './chatRoutes';
import cannedResponseRoutes from './cannedResponseRoutes';
import slaPolicyRoutes from './slaPolicyRoutes';
import dashboardRoutes from './dashboardRoutes';
import userRoutes from './userRoutes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/tickets', ticketRoutes);
router.use('/my-tickets', myTicketRoutes);
router.use('/kb', kbRoutes);
router.use('/chat', chatRoutes);
router.use('/canned-responses', cannedResponseRoutes);
router.use('/sla-policies', slaPolicyRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/users', userRoutes);

export default router;
