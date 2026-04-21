import KnowledgeBaseArticle from '../models/KnowledgeBaseArticle';
import { IKnowledgeBaseArticle } from '../types';
import mongoose from 'mongoose';

export class KBService {
  static async getCategories(): Promise<string[]> {
    const categories = await KnowledgeBaseArticle.distinct('category', { category: { $ne: '' } });
    return (categories as string[]).filter(Boolean).sort();
  }

  static async listPublished(filters: {
    search?: string;
    category?: string;
    page?: number;
    limit?: number;
  }): Promise<{ articles: IKnowledgeBaseArticle[]; total: number; page: number; limit: number }> {
    const { page = 1, limit = 10, search, category } = filters;
    const query: Record<string, unknown> = { status: 'published' };

    if (category) query.category = category;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
        { excerpt: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (page - 1) * limit;
    const [articles, total] = await Promise.all([
      KnowledgeBaseArticle.find(query)
        .select('-votes')
        .populate('author', 'name email avatar')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean() as unknown as Promise<IKnowledgeBaseArticle[]>,
      KnowledgeBaseArticle.countDocuments(query),
    ]);

    return { articles, total, page, limit };
  }

  static async getByIdOrSlug(idOrSlug: string): Promise<IKnowledgeBaseArticle> {
    let article: IKnowledgeBaseArticle | null = null;

    if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
      article = await KnowledgeBaseArticle.findById(idOrSlug).populate('author', 'name email avatar');
    }
    if (!article) {
      article = await KnowledgeBaseArticle.findOne({ slug: idOrSlug }).populate('author', 'name email avatar');
    }
    if (!article) throw new Error('Article not found');

    await KnowledgeBaseArticle.findByIdAndUpdate(article._id, { $inc: { viewCount: 1 } });
    return article;
  }

  static async create(data: {
    title: string;
    slug: string;
    content: string;
    excerpt: string;
    category: string;
    tags?: string[];
    author: string;
    status?: string;
  }): Promise<IKnowledgeBaseArticle> {
    const existing = await KnowledgeBaseArticle.findOne({ slug: data.slug });
    if (existing) throw new Error('An article with this slug already exists');

    const article = await KnowledgeBaseArticle.create(data);
    return article.populate('author', 'name email avatar');
  }

  static async update(
    id: string,
    data: Partial<{
      title: string;
      slug: string;
      content: string;
      excerpt: string;
      category: string;
      tags: string[];
      status: string;
    }>
  ): Promise<IKnowledgeBaseArticle> {
    const article = await KnowledgeBaseArticle.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true })
      .populate('author', 'name email avatar');
    if (!article) throw new Error('Article not found');
    return article;
  }

  static async delete(id: string): Promise<void> {
    const article = await KnowledgeBaseArticle.findByIdAndDelete(id);
    if (!article) throw new Error('Article not found');
  }

  static async markHelpful(id: string, helpful: boolean, userId: string): Promise<IKnowledgeBaseArticle> {
    const article = await KnowledgeBaseArticle.findById(id).populate('author', 'name email avatar');
    if (!article) throw new Error('Article not found');

    const existingVote = article.votes.find((vote) => String(vote.user) === userId);
    if (!existingVote) {
      article.votes.push({
        user: new mongoose.Types.ObjectId(userId),
        helpful,
        votedAt: new Date(),
      });
      if (helpful) {
        article.helpfulCount += 1;
      } else {
        article.notHelpfulCount += 1;
      }
      await article.save();
      return article;
    }

    if (existingVote.helpful === helpful) {
      return article;
    }

    existingVote.helpful = helpful;
    existingVote.votedAt = new Date();
    if (helpful) {
      article.helpfulCount += 1;
      article.notHelpfulCount = Math.max(0, article.notHelpfulCount - 1);
    } else {
      article.notHelpfulCount += 1;
      article.helpfulCount = Math.max(0, article.helpfulCount - 1);
    }
    await article.save();
    return article;
  }
}
