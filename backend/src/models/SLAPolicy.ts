import mongoose, { Schema, Model } from 'mongoose';
import { ISLAPolicy } from '../types';

const slaPolicySchema = new Schema<ISLAPolicy>(
  {
    name: { type: String, required: true, trim: true },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      required: true,
      unique: true,
    },
    responseTime: { type: Number, required: true },
    resolutionTime: { type: Number, required: true },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc: unknown, ret: Record<string, unknown>) {
        ret.id = String(ret._id);
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

const SLAPolicy: Model<ISLAPolicy> = mongoose.model<ISLAPolicy>('SLAPolicy', slaPolicySchema);
export default SLAPolicy;
