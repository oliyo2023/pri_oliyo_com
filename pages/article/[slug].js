import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

export default function Article() {
  const router = useRouter();
  const { slug } = router.query;
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (slug) {
      const fetchArticle = async () => {
        setLoading(true);
        try {
          const res = await fetch(`/api/article/${slug}`);
          if (!res.ok) {
            if (res.status === 404) {
              throw new Error('文章未找到');
            } else {
              throw new Error(`Failed to fetch article: ${res.status}`);
            }
          }
          const data = await res.json();
          setArticle(data);
        } catch (err) {
          setError(err.message);
        } finally {
          setLoading(false);
        }
      };

      fetchArticle();
    }
  }, [slug]);

  if (loading) {
    return <div className="container"><div className="loading">加载中...</div></div>;
  }

  if (error) {
    return <div className="container"><div className="error">错误: {error}</div></div>;
  }

  if (!article) {
    return <div className="container"><div className="error">文章未找到</div></div>;
  }

  return (
    <div className="container">
      <div className="header">
        <h1>{article.title}</h1>
      </div>
      
      <div className="article">
        <div 
          className="article-content"
          dangerouslySetInnerHTML={{ __html: article.content }} 
        />
      </div>
    </div>
  );
}