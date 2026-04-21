import mongoose, { Schema, Model } from 'mongoose';
import { IKnowledgeBaseArticle } from '../types';

const articleVoteSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    helpful: { type: Boolean, required: true },
    votedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const knowledgeBaseArticleSchema = new Schema<IKnowledgeBaseArticle>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    content: { type: String, required: true },
    excerpt: { type: String, required: true },
    category: { type: String, required: true },
    tags: [{ type: String }],
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    viewCount: { type: Number, default: 0 },
    helpfulCount: { type: Number, default: 0 },
    notHelpfulCount: { type: Number, default: 0 },
    votes: { type: [articleVoteSchema], default: [] },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc: unknown, ret: Record<string, unknown>) {
        ret.id = String(ret._id);
        delete ret._id;
        delete ret.__v;
        delete ret.votes;
        return ret;
      },
    },
  }
);

knowledgeBaseArticleSchema.index({ slug: 1 });
knowledgeBaseArticleSchema.index({ status: 1 });
knowledgeBaseArticleSchema.index({ category: 1 });
knowledgeBaseArticleSchema.index({ title: 'text', content: 'text' });

const KnowledgeBaseArticle: Model<IKnowledgeBaseArticle> = mongoose.model<IKnowledgeBaseArticle>(
  'KnowledgeBaseArticle',
  knowledgeBaseArticleSchema
);
export default KnowledgeBaseArticle;
