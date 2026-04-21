import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { useKnowledgeBase } from '../hooks/useKnowledgeBase';
import { ArticleDetail } from '../components/kb/ArticleDetail';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

export default function ArticlePage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { article, loading, fetchArticle, voteArticle } = useKnowledgeBase();

  useEffect(() => {
    if (slug) fetchArticle(slug);
  }, [slug, fetchArticle]);

  if (loading || !article) return <LoadingSpinner />;

  return (
    <ArticleDetail
      article={article}
      onBack={() => navigate('/kb')}
      onVote={(helpful) => voteArticle(article.id, helpful)}
    />
  );
}
