import { Request, Response } from 'express';
import { KBService } from '../services';
import { AuthRequest } from '../types';
import { normalizeError } from '../utils/errors';

function paramId(req: Request): string {
  return req.params.id as string;
}

function paramIdOrSlug(req: Request): string {
  return req.params.idOrSlug as string;
}

export class KBController {
  static async listCategories(req: Request, res: Response): Promise<void> {
    try {
      const categories = await KBService.getCategories();
      res.json({ data: categories });
    } catch (err) {
      const { message } = normalizeError(err, 'Failed to list categories');
      res.status(500).json({ error: message });
    }
  }

  static async list(req: Request, res: Response): Promise<void> {
    try {
      const { page, limit, search, category } = req.query;
      const result = await KBService.listPublished({
        page: page ? parseInt(page as string, 10) : undefined,
        limit: limit ? parseInt(limit as string, 10) : undefined,
        search: search as string,
        category: category as string,
      });
      res.json({
        data: result.articles,
        meta: {
          page: result.page,
          limit: result.limit,
          total: result.total,
          totalPages: Math.ceil(result.total / result.limit),
        },
      });
    } catch (err) {
      const { message } = normalizeError(err, 'Failed to list articles');
      res.status(500).json({ error: message });
    }
  }

  static async getByIdOrSlug(req: Request, res: Response): Promise<void> {
    try {
      const article = await KBService.getByIdOrSlug(paramIdOrSlug(req));
      res.json({ data: article });
    } catch (err) {
      const { message, isCastError } = normalizeError(err, 'Failed to get article');
      const status = isCastError ? 400 : message === 'Article not found' ? 404 : 500;
      res.status(status).json({ error: message });
    }
  }

  static async create(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { title, content, published } = req.body;
      const baseSlug = (req.body.slug || title)
        .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const excerpt = req.body.excerpt
        || content.replace(/\s+/g, ' ').trim().slice(0, 160);
      const slug = req.body.slug ? baseSlug : `${baseSlug}-${Date.now().toString(36)}`;
      const status = published === true || published === 'true' ? 'published' : 'draft';
      const article = await KBService.create({ ...req.body, slug, excerpt, status, author: req.user!.id });
      res.status(201).json({ data: article });
    } catch (err) {
      const { message } = normalizeError(err, 'Failed to create article');
      const status = message.includes('already exists') ? 409 : 500;
      res.status(status).json({ error: message });
    }
  }

  static async update(req: Request, res: Response): Promise<void> {
    try {
      const updateData = { ...req.body };
      if ('published' in updateData) {
        updateData.status = updateData.published === true || updateData.published === 'true' ? 'published' : 'draft';
        delete updateData.published;
      }
      const article = await KBService.update(paramId(req), updateData);
      res.json({ data: article });
    } catch (err) {
      const { message, isCastError } = normalizeError(err, 'Failed to update article');
      const status = isCastError ? 400 : message === 'Article not found' ? 404 : 500;
      res.status(status).json({ error: message });
    }
  }

  static async delete(req: Request, res: Response): Promise<void> {
    try {
      await KBService.delete(paramId(req));
      res.json({ data: { message: 'Article deleted successfully' } });
    } catch (err) {
      const { message, isCastError } = normalizeError(err, 'Failed to delete article');
      const status = isCastError ? 400 : message === 'Article not found' ? 404 : 500;
      res.status(status).json({ error: message });
    }
  }

  static async markHelpful(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }
      const { helpful } = req.body;
      const article = await KBService.markHelpful(paramId(req), helpful, req.user.id);
      res.json({ data: article });
    } catch (err) {
      const { message, isCastError } = normalizeError(err, 'Failed to update article');
      const status = isCastError ? 400 : message === 'Article not found' ? 404 : 500;
      res.status(status).json({ error: message });
    }
  }
}
