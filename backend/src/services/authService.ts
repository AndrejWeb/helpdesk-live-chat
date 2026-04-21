import jwt from 'jsonwebtoken';
import config from '../config';
import User from '../models/User';
import { IUser } from '../types';

export class AuthService {
  private static validatePasswordStrength(password: string): void {
    if (password.length < 12) {
      throw new Error('Password must be at least 12 characters');
    }
    if (!/[A-Z]/.test(password)) {
      throw new Error('Password must include at least one uppercase letter');
    }
    if (!/[a-z]/.test(password)) {
      throw new Error('Password must include at least one lowercase letter');
    }
    if (!/\d/.test(password)) {
      throw new Error('Password must include at least one number');
    }
    if (!/[^A-Za-z0-9]/.test(password)) {
      throw new Error('Password must include at least one special character');
    }
  }

  static generateToken(user: IUser): string {
    return jwt.sign({ id: String(user._id), role: user.role }, config.jwtSecret, {
      expiresIn: config.jwtExpiresIn as string,
    } as jwt.SignOptions);
  }

  static async register(data: {
    name: string;
    email: string;
    password: string;
    role?: string;
  }): Promise<{ user: IUser; token: string }> {
    const normalizedEmail = data.email.trim().toLowerCase();
    this.validatePasswordStrength(data.password);

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      throw new Error('Email already registered');
    }

    const user = await User.create({
      name: data.name.trim(),
      email: normalizedEmail,
      password: data.password,
      role: data.role || 'customer',
    });

    const token = this.generateToken(user);
    return { user, token };
  }

  static async login(email: string, password: string): Promise<{ user: IUser; token: string }> {
    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      throw new Error('Invalid email or password');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new Error('Invalid email or password');
    }

    user.isOnline = true;
    user.lastSeen = new Date();
    await user.save();

    const token = this.generateToken(user);
    return { user, token };
  }

  static async getProfile(userId: string): Promise<IUser> {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  }

  static async updateProfile(
    userId: string,
    data: { name?: string; email?: string; avatar?: string; department?: string; settings?: Record<string, unknown> }
  ): Promise<IUser> {
    const updates: Record<string, unknown> = {};

    if (typeof data.name === 'string') updates.name = data.name.trim();
    if (typeof data.email === 'string') {
      const normalized = data.email.trim().toLowerCase();
      const existing = await User.findOne({ email: normalized, _id: { $ne: userId } });
      if (existing) throw new Error('Email already in use');
      updates.email = normalized;
    }
    if (typeof data.avatar === 'string') updates.avatar = data.avatar.trim();
    if (typeof data.department === 'string') updates.department = data.department.trim();
    if (data.settings && typeof data.settings === 'object' && !Array.isArray(data.settings)) {
      updates.settings = data.settings;
    }

    if (Object.keys(updates).length === 0) {
      throw new Error('No valid profile fields provided');
    }

    const user = await User.findByIdAndUpdate(userId, { $set: updates }, { new: true, runValidators: true });
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  }

  static async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    const user = await User.findById(userId);
    if (!user) throw new Error('User not found');

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) throw new Error('Current password is incorrect');

    this.validatePasswordStrength(newPassword);
    user.password = newPassword;
    await user.save();
  }

  static async markOffline(userId: string): Promise<void> {
    await User.findByIdAndUpdate(userId, {
      $set: {
        isOnline: false,
        lastSeen: new Date(),
      },
    });
  }
}
