import { BookOpen, Search } from 'lucide-react';
import type { Article } from '../../types';

interface ArticleListProps {
  articles: Article[];
  search: string;
  category: string;
  categories: string[];
  onSearchChange: (v: string) => void;
  onCategoryChange: (v: string) => void;
  onSelect: (article: Article) => void;
}

export function ArticleList({
  articles, search, category, categories,
  onSearchChange, onCategoryChange, onSelect,
}: ArticleListProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search articles..."
            className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none"
          />
        </div>
        <select
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {articles.map((article) => (
          <button
            key={article.id}
            onClick={() => onSelect(article)}
            className="bg-white rounded-xl border border-gray-200 p-5 text-left hover:shadow-md transition-shadow"
          >
            <div className="flex items-start gap-3">
              <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
                <BookOpen size={20} />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-gray-900 text-sm truncate">{article.title}</h4>
                <p className="text-xs text-gray-500 mt-1">{article.category}</p>
                <p className="text-xs text-gray-400 mt-2 line-clamp-2">{article.content?.substring(0, 120)}...</p>
              </div>
            </div>
          </button>
        ))}
      </div>

      {articles.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          <BookOpen size={40} className="mx-auto mb-2 opacity-50" />
          <p>No articles found</p>
        </div>
      )}
    </div>
  );
}
