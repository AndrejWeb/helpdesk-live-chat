import { useState, useCallback } from 'react';
import apiClient from '../api/client';
import type { Article } from '../types';

function toNumber(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return 0;
}

function normalizeArticle(raw: unknown): Article {
  const article = raw as Record<string, unknown>;
  const author = (article.author as Record<string, unknown>) || {};
  const status = String(article.status ?? '');
  return {
    ...(article as unknown as Article),
    id: String(article.id ?? article._id ?? ''),
    slug: String(article.slug ?? ''),
    category: String(article.category ?? ''),
    author: {
      id: String(author.id ?? author._id ?? ''),
      name: String(author.name ?? 'Unknown'),
      email: String(author.email ?? ''),
      role: 'agent',
      avatar: typeof author.avatar === 'string' ? author.avatar : undefined,
      createdAt: String(author.createdAt ?? ''),
    },
    helpfulVotes: toNumber(article.helpfulVotes ?? article.helpfulCount),
    notHelpfulVotes: toNumber(article.notHelpfulVotes ?? article.notHelpfulCount),
    published: Boolean(article.published ?? status === 'published'),
    createdAt: String(article.createdAt ?? ''),
    updatedAt: String(article.updatedAt ?? ''),
    content: String(article.content ?? ''),
    title: String(article.title ?? ''),
  };
}

export function useKnowledgeBase() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchArticles = useCallback(async (search?: string, category?: string) => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (search) params.search = search;
      if (category) params.category = category;
      const res = await apiClient.get<Article[]>('/kb/articles', { params });
      const items = Array.isArray(res.data) ? res.data.map((item) => normalizeArticle(item)) : [];
      setArticles(items);
    } catch {
      setArticles([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchArticle = useCallback(async (slug: string) => {
    setLoading(true);
    try {
      const res = await apiClient.get<Article>(`/kb/articles/${slug}`);
      setArticle(normalizeArticle(res.data));
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  const saveArticle = useCallback(async (data: Partial<Article>, id?: string) => {
    if (id) {
      const res = await apiClient.put<Article>(`/kb/articles/${id}`, data);
      setArticle(normalizeArticle(res.data));
    } else {
      const res = await apiClient.post<Article>('/kb/articles', data);
      setArticle(normalizeArticle(res.data));
    }
  }, []);

  const voteArticle = useCallback(async (id: string, helpful: boolean) => {
    const res = await apiClient.post<Article>(`/kb/articles/${id}/vote`, { helpful });
    setArticle(normalizeArticle(res.data));
  }, []);

  return { articles, article, loading, fetchArticles, fetchArticle, saveArticle, voteArticle };
}
