import { Request, Response } from 'express';
import { AuthService } from '../services';
import { AuthRequest } from '../types';
import config from '../config';
import { normalizeError } from '../utils/errors';

const AUTH_COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

function setAuthCookie(res: Response, token: string): void {
  res.cookie(config.authCookieName, token, {
    httpOnly: true,
    secure: config.authCookieSecure,
    sameSite: 'lax',
    maxAge: AUTH_COOKIE_MAX_AGE_MS,
    path: '/',
  });
}

function clearAuthCookie(res: Response): void {
  res.clearCookie(config.authCookieName, {
    httpOnly: true,
    secure: config.authCookieSecure,
    sameSite: 'lax',
    path: '/',
  });
}

export class AuthController {
  static async register(req: Request, res: Response): Promise<void> {
    try {
      const { name, email, password } = req.body;
      const result = await AuthService.register({ name, email, password });
      setAuthCookie(res, result.token);
      res.status(201).json({ data: { user: result.user, token: result.token } });
    } catch (err) {
      const { message } = normalizeError(err, 'Registration failed');
      const status = message === 'Email already registered' ? 409 : message.includes('Password') ? 422 : 500;
      res.status(status).json({ error: message });
    }
  }

  static async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;
      const result = await AuthService.login(email, password);
      setAuthCookie(res, result.token);
      res.json({ data: { user: result.user, token: result.token } });
    } catch (err) {
      const { message } = normalizeError(err, 'Login failed');
      res.status(401).json({ error: message });
    }
  }

  static async me(req: AuthRequest, res: Response): Promise<void> {
    try {
      const user = await AuthService.getProfile(req.user!.id);
      res.json({ data: user });
    } catch (err) {
      const { message } = normalizeError(err, 'Failed to get profile');
      res.status(404).json({ error: message });
    }
  }

  static async updateProfile(req: AuthRequest, res: Response): Promise<void> {
    try {
      const user = await AuthService.updateProfile(req.user!.id, req.body);
      res.json({ data: user });
    } catch (err) {
      const { message } = normalizeError(err, 'Failed to update profile');
      res.status(400).json({ error: message });
    }
  }

  static async changePassword(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { currentPassword, newPassword } = req.body;
      await AuthService.changePassword(req.user!.id, currentPassword, newPassword);
      res.json({ data: { message: 'Password changed successfully' } });
    } catch (err) {
      const { message } = normalizeError(err, 'Failed to change password');
      const status = message === 'Current password is incorrect' ? 400 : message.includes('Password') ? 422 : 500;
      res.status(status).json({ error: message });
    }
  }

  static async logout(req: AuthRequest, res: Response): Promise<void> {
    try {
      await AuthService.markOffline(req.user!.id);
    } catch {
      // keep logout response shape even if user state update fails
    }

    clearAuthCookie(res);
    res.json({ data: { message: 'Logged out successfully' } });
  }
}
