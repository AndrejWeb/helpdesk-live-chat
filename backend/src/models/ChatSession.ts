import mongoose, { Schema, Model } from 'mongoose';
import { IChatSession, IChatMessage } from '../types';

const chatMessageSchema = new Schema<IChatMessage>(
  {
    sender: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true },
    type: { type: String, enum: ['text', 'system', 'canned'], default: 'text' },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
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

const chatSessionSchema = new Schema<IChatSession>(
  {
    customer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    agent: { type: Schema.Types.ObjectId, ref: 'User' },
    status: {
      type: String,
      enum: ['waiting', 'active', 'closed'],
      default: 'waiting',
    },
    department: { type: String },
    rating: { type: Number, min: 1, max: 5 },
    ratingComment: { type: String },
    messages: [chatMessageSchema],
    startedAt: { type: Date, default: Date.now },
    endedAt: { type: Date },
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

chatSessionSchema.index({ status: 1 });
chatSessionSchema.index({ customer: 1 });
chatSessionSchema.index({ agent: 1 });

const ChatSession: Model<IChatSession> = mongoose.model<IChatSession>('ChatSession', chatSessionSchema);
export default ChatSession;
