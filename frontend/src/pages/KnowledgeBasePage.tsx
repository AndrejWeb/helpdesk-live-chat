import { useEffect, useState } from 'react';
import apiClient from '../api/client';
import { useKnowledgeBase } from '../hooks/useKnowledgeBase';
import { useAuthStore } from '../stores/authStore';
import { ArticleList } from '../components/kb/ArticleList';
import { ArticleDetail } from '../components/kb/ArticleDetail';
import { ArticleEditor } from '../components/kb/ArticleEditor';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { Plus } from 'lucide-react';
import type { Article } from '../types';

export default function KnowledgeBasePage() {
  const { articles, article, loading, fetchArticles, fetchArticle, saveArticle, voteArticle } = useKnowledgeBase();
  const { user } = useAuthStore();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const [allCategories, setAllCategories] = useState<string[]>([]);

  const isAgent = user?.role === 'admin' || user?.role === 'agent';

  useEffect(() => {
    fetchArticles(search || undefined, category || undefined);
  }, [search, category, fetchArticles]);

  useEffect(() => {
    apiClient.get<string[]>('/kb/categories')
      .then((res) => setAllCategories(Array.isArray(res.data) ? res.data : []))
      .catch(() => setAllCategories([]));
  }, []);

  // Merge server categories with any categories visible in current article list
  const categories = [...new Set([...allCategories, ...articles.map((a) => a.category).filter(Boolean)])].sort();

  const handleSelect = (a: Article) => {
    setSelectedArticle(a);
    fetchArticle(a.slug || a.id);
  };

  const handleSave = async (data: Partial<Article>) => {
    await saveArticle(data, editingArticle?.id);
    setShowEditor(false);
    setEditingArticle(null);
    fetchArticles();
    // Refresh categories after save
    apiClient.get<string[]>('/kb/categories')
      .then((res) => setAllCategories(Array.isArray(res.data) ? res.data : []))
      .catch(() => {});
  };

  if (loading && articles.length === 0) return <LoadingSpinner />;

  if (selectedArticle && article) {
    return (
      <div>
        <div className="flex justify-between items-center mb-4">
          <div />
          {isAgent && (
            <Button size="sm" variant="secondary" onClick={() => { setEditingArticle(article); setShowEditor(true); }}>
              Edit
            </Button>
          )}
        </div>
        <ArticleDetail
          article={article}
          onBack={() => setSelectedArticle(null)}
          onVote={(helpful) => voteArticle(article.id, helpful)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Knowledge Base</h1>
          <p className="text-sm text-gray-500 mt-1">Find answers to common questions</p>
        </div>
        {isAgent && (
          <Button onClick={() => { setEditingArticle(null); setShowEditor(true); }}>
            <Plus size={16} className="mr-1.5" />
            New Article
          </Button>
        )}
      </div>

      <ArticleList
        articles={articles}
        search={search}
        category={category}
        categories={categories}
        onSearchChange={setSearch}
        onCategoryChange={setCategory}
        onSelect={handleSelect}
      />

      <Modal open={showEditor} onClose={() => setShowEditor(false)} title={editingArticle ? 'Edit Article' : 'New Article'} size="lg">
        <ArticleEditor
          article={editingArticle}
          onSave={handleSave}
          onCancel={() => setShowEditor(false)}
        />
      </Modal>
    </div>
  );
}
