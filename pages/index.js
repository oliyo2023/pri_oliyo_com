import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function Home() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        const res = await fetch('/api/articles');
        if (!res.ok) {
          throw new Error(`Failed to fetch articles: ${res.status}`);
        }
        const data = await res.json();
        setArticles(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchArticles();
  }, []);

  if (loading) {
    return (
      <div className="app">
        <div className="container">
          <div className="status-message status-loading">
            <div className="loading-spinner"></div>
            加载中...
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app">
        <div className="container">
          <div className="status-message status-error">
            ❌ 错误: {error}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="container">
        <div className="header fade-in">
          <div className="header-content">
            <h1>📚 知识库</h1>
            <div className="header-actions">
              <Link href="/create">
                <a className="create-button">✨ 发布文章</a>
              </Link>
            </div>
          </div>
        </div>

        <div className="card fade-in">
          <div className="card-header">
            <h2 className="card-title">📄 所有文章</h2>
            <div className="card-meta">
              <span>共 {articles.length} 篇文章</span>
            </div>
          </div>

          <div className="article-list">
            {articles.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">📝</div>
                <h3>暂无文章</h3>
                <p>来发布第一篇文章吧！</p>
              </div>
            ) : (
              articles.map(article => (
                <article key={article.id} className="article-item">
                  <Link href="/article/[slug]" as={`/article/${article.slug}`}>
                    <a className="article-title">{article.title}</a>
                  </Link>
                  <div className="article-excerpt">
                    点击查看文章详情...
                  </div>
                  <div className="card-meta">
                    <span>🕐 {new Date(article.created_at).toLocaleDateString('zh-CN')}</span>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}