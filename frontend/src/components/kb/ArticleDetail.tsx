import { ThumbsUp, ThumbsDown, ArrowLeft } from 'lucide-react';
import type { Article } from '../../types';

interface ArticleDetailProps {
  article: Article;
  onBack: () => void;
  onVote: (helpful: boolean) => void;
}

export function ArticleDetail({ article, onBack, onVote }: ArticleDetailProps) {
  return (
    <div className="max-w-3xl mx-auto">
      <button
        onClick={onBack}
        className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4"
      >
        <ArrowLeft size={16} />
        Back to articles
      </button>

      <article className="bg-white rounded-xl border border-gray-200 p-6 lg:p-8">
        <div className="mb-6">
          <span className="text-xs text-indigo-600 font-medium bg-indigo-50 px-2 py-1 rounded">
            {article.category}
          </span>
          <h1 className="text-2xl font-bold text-gray-900 mt-3">{article.title}</h1>
          <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
            <span>By {article.author?.name || 'Admin'}</span>
            <span>·</span>
            <span>{new Date(article.updatedAt).toLocaleDateString()}</span>
          </div>
        </div>

        <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap">
          {article.content}
        </div>

        <div className="mt-8 pt-6 border-t border-gray-200">
          <p className="text-sm text-gray-600 mb-3">Was this article helpful?</p>
          <p className="text-xs text-gray-500 mb-3">
            {article.helpfulVotes + article.notHelpfulVotes} total votes
          </p>
          <div className="flex items-center gap-3">
            <button
              onClick={() => onVote(true)}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-green-50 hover:border-green-300 hover:text-green-700 transition-colors"
            >
              <ThumbsUp size={16} />
              Helpful ({article.helpfulVotes})
            </button>
            <button
              onClick={() => onVote(false)}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-red-50 hover:border-red-300 hover:text-red-700 transition-colors"
            >
              <ThumbsDown size={16} />
              Not Helpful ({article.notHelpfulVotes})
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}
