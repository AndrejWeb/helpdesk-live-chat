import { Router } from 'express';
import { body } from 'express-validator';
import { AuthController } from '../controllers';
import { authenticate } from '../middleware/auth';
import { createRateLimiter } from '../middleware/rateLimit';
import { validate } from '../middleware/validate';
import { AuthRequest } from '../types';
import { Response } from 'express';

const router = Router();
const loginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'Too many login attempts. Please try again in 15 minutes.',
  keyGenerator: (req) => `${req.ip}:${String(req.body?.email || '').toLowerCase()}`,
});

router.post(
  '/register',
  [
    body('name').notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password')
      .isLength({ min: 12 })
      .withMessage('Password must be at least 12 characters')
      .matches(/[A-Z]/)
      .withMessage('Password must include at least one uppercase letter')
      .matches(/[a-z]/)
      .withMessage('Password must include at least one lowercase letter')
      .matches(/\d/)
      .withMessage('Password must include at least one number')
      .matches(/[^A-Za-z0-9]/)
      .withMessage('Password must include at least one special character'),
  ],
  validate,
  AuthController.register
);

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  loginLimiter,
  validate,
  AuthController.login
);

router.get('/me', authenticate, (req, res) => AuthController.me(req as AuthRequest, res as Response));
router.patch('/me', authenticate, (req, res) => AuthController.updateProfile(req as AuthRequest, res as Response));
router.post('/change-password', authenticate, (req, res) => AuthController.changePassword(req as AuthRequest, res as Response));

router.put('/profile', authenticate, (req, res) => AuthController.updateProfile(req as AuthRequest, res as Response));
router.post('/logout', authenticate, AuthController.logout);

export default router;
