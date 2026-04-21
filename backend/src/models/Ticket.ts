import mongoose, { Schema, Model } from 'mongoose';
import { ITicket, ITicketMessage } from '../types';

const ticketMessageSchema = new Schema<ITicketMessage>(
  {
    sender: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true },
    type: { type: String, enum: ['reply', 'internal_note', 'system'], default: 'reply' },
    attachments: [{ type: String }],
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

const ticketSchema = new Schema<ITicket>(
  {
    ticketNumber: { type: String, unique: true },
    subject: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    status: {
      type: String,
      enum: ['open', 'in_progress', 'waiting', 'resolved', 'closed'],
      default: 'open',
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
    },
    category: {
      type: String,
      enum: ['general', 'technical', 'billing', 'feature_request', 'bug'],
      default: 'general',
    },
    channel: {
      type: String,
      enum: ['web', 'email', 'chat', 'phone'],
      default: 'web',
    },
    customer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    assignedAgent: { type: Schema.Types.ObjectId, ref: 'User' },
    department: { type: String },
    tags: [{ type: String }],
    slaDeadline: { type: Date },
    slaBreached: { type: Boolean, default: false },
    satisfactionRating: { type: Number, min: 1, max: 5 },
    satisfactionComment: { type: String },
    messages: [ticketMessageSchema],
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

ticketSchema.pre('save', async function (next) {
  if (this.isNew && !this.ticketNumber) {
    const count = await mongoose.model('Ticket').countDocuments();
    this.ticketNumber = `TK-${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

ticketSchema.index({ status: 1 });
ticketSchema.index({ priority: 1 });
ticketSchema.index({ customer: 1 });
ticketSchema.index({ assignedAgent: 1 });
ticketSchema.index({ ticketNumber: 1 });

const Ticket: Model<ITicket> = mongoose.model<ITicket>('Ticket', ticketSchema);
export default Ticket;
