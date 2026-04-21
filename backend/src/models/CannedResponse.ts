import mongoose, { Schema, Model } from 'mongoose';
import { ICannedResponse } from '../types';

const cannedResponseSchema = new Schema<ICannedResponse>(
  {
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true },
    category: { type: String, required: true },
    shortcut: { type: String, required: true, unique: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    isGlobal: { type: Boolean, default: false },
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

cannedResponseSchema.index({ shortcut: 1 });

const CannedResponse: Model<ICannedResponse> = mongoose.model<ICannedResponse>(
  'CannedResponse',
  cannedResponseSchema
);
export default CannedResponse;
