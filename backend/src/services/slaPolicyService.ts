import SLAPolicy from '../models/SLAPolicy';
import { ISLAPolicy } from '../types';

export class SLAPolicyService {
  static async list(): Promise<ISLAPolicy[]> {
    return SLAPolicy.find().sort({ priority: 1 }).lean() as unknown as Promise<ISLAPolicy[]>;
  }

  static async create(data: {
    name: string;
    priority: string;
    responseTime: number;
    resolutionTime: number;
    isActive?: boolean;
  }): Promise<ISLAPolicy> {
    const existing = await SLAPolicy.findOne({ priority: data.priority });
    if (existing) throw new Error('An SLA policy for this priority already exists');
    return SLAPolicy.create(data);
  }

  static async update(
    id: string,
    data: Partial<{ name: string; responseTime: number; resolutionTime: number; isActive: boolean }>
  ): Promise<ISLAPolicy> {
    const policy = await SLAPolicy.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true });
    if (!policy) throw new Error('SLA policy not found');
    return policy;
  }

  static async delete(id: string): Promise<void> {
    const policy = await SLAPolicy.findByIdAndDelete(id);
    if (!policy) throw new Error('SLA policy not found');
  }
}
