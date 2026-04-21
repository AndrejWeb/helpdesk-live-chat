import CannedResponse from '../models/CannedResponse';
import { ICannedResponse } from '../types';

export class CannedResponseService {
  private static normalizeShortcut(shortcut: string): string {
    return shortcut.trim().replace(/^\/+/, '').toLowerCase();
  }

  static async list(userId: string, role: string): Promise<ICannedResponse[]> {
    const query = role === 'admin'
      ? {}
      : { $or: [{ isGlobal: true }, { createdBy: userId }] };

    return CannedResponse.find(query)
      .populate('createdBy', 'name email')
      .sort({ category: 1, title: 1 })
      .lean() as unknown as Promise<ICannedResponse[]>;
  }

  static async create(data: {
    title: string;
    content: string;
    category: string;
    shortcut: string;
    createdBy: string;
    isGlobal?: boolean;
  }): Promise<ICannedResponse> {
    const normalizedShortcut = this.normalizeShortcut(data.shortcut);
    const existing = await CannedResponse.findOne({
      shortcut: { $regex: `^/?${normalizedShortcut}$`, $options: 'i' },
    });
    if (existing) throw new Error('A canned response with this shortcut already exists');

    const response = await CannedResponse.create({ ...data, shortcut: normalizedShortcut });
    return response.populate('createdBy', 'name email');
  }

  static async update(
    id: string,
    data: Partial<{ title: string; content: string; category: string; shortcut: string; isGlobal: boolean }>
  ): Promise<ICannedResponse> {
    const updateData = { ...data };
    if (typeof updateData.shortcut === 'string') {
      const normalizedShortcut = this.normalizeShortcut(updateData.shortcut);
      const conflicting = await CannedResponse.findOne({
        _id: { $ne: id },
        shortcut: { $regex: `^/?${normalizedShortcut}$`, $options: 'i' },
      });
      if (conflicting) throw new Error('A canned response with this shortcut already exists');
      updateData.shortcut = normalizedShortcut;
    }

    const response = await CannedResponse.findByIdAndUpdate(id, { $set: updateData }, { new: true, runValidators: true })
      .populate('createdBy', 'name email');
    if (!response) throw new Error('Canned response not found');
    return response;
  }

  static async findByShortcut(shortcut: string, userId: string, role: string): Promise<ICannedResponse | null> {
    const normalizedShortcut = this.normalizeShortcut(shortcut);
    const shortcutMatcher = { $regex: `^/?${normalizedShortcut}$`, $options: 'i' };
    const query =
      role === 'admin'
        ? { shortcut: shortcutMatcher }
        : { shortcut: shortcutMatcher, $or: [{ isGlobal: true }, { createdBy: userId }] };

    return CannedResponse.findOne(query).populate('createdBy', 'name email');
  }

  static async delete(id: string): Promise<void> {
    const response = await CannedResponse.findByIdAndDelete(id);
    if (!response) throw new Error('Canned response not found');
  }
}
