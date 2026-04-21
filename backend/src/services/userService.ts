import User from '../models/User';
import { IUser } from '../types';

export class UserService {
  static async list(
    page = 1,
    limit = 20,
    filters?: { role?: string; includeUserId?: string }
  ): Promise<{ users: IUser[]; total: number; page: number; limit: number }> {
    const skip = (page - 1) * limit;
    const query: Record<string, unknown> = {};
    const role = filters?.role;
    const includeUserId = filters?.includeUserId;

    if (role && ['admin', 'agent', 'customer'].includes(role)) {
      if (includeUserId) {
        query.$or = [{ role }, { _id: includeUserId }];
      } else {
        query.role = role;
      }
    } else if (includeUserId) {
      query._id = includeUserId;
    }

    const [users, total] = await Promise.all([
      User.find(query)
        .select('-password')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean() as unknown as Promise<IUser[]>,
      User.countDocuments(query),
    ]);
    return { users, total, page, limit };
  }

  static async changeRole(userId: string, role: string): Promise<IUser> {
    if (!['admin', 'agent', 'customer'].includes(role)) {
      throw new Error('Invalid role');
    }
    const user = await User.findByIdAndUpdate(userId, { $set: { role } }, { new: true });
    if (!user) throw new Error('User not found');
    return user;
  }
}
