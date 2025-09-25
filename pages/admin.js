import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function Admin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState('');
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  async function fetchArticles() {
    try {
      const res = await fetch(`/api/articles`);
      if (!res.ok) {
        throw new Error(`Failed to fetch articles: ${res.status}`);
      }
      const data = await res.json();
      setArticles(data.articles || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    if (token) {
      setIsAuthenticated(true);
      fetchArticles();
    }
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (data.success) {
        // In a real app, the token would be returned from the API
        localStorage.setItem('authToken', 'dummy-token-for-now');
        setIsAuthenticated(true);
      } else {
        setError(data.message || '登录失败');
      }
    } catch (err) {
      setError('无法连接到服务器');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="app">
        {/* 粒子背景效果 */}
        <div className="particles" id="login-particles"></div>
        
        <div className="container" style={{ maxWidth: '400px', marginTop: '5rem' }}>
          <div className="modern-card">
            <div className="card-header">
              <h1 className="card-title gradient-text neon-text floating">后台登录</h1>
            </div>
            <form onSubmit={handleLogin} className="form-grid">
              <div className="form-group">
                <label htmlFor="username" className="gradient-text">用户名</label>
                <input
                  type="text"
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className="modern-input"
                />
              </div>
              <div className="form-group">
                <label htmlFor="password" className="gradient-text">密码</label>
                <input
                  type="password"
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="modern-input"
                />
              </div>
              {error && <p style={{ color: 'red' }}>{error}</p>}
              <button type="submit" className="glass-button">登录</button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      {/* 粒子背景效果 */}
      <div className="particles" id="admin-particles"></div>
      
      <div className="container">
        <div className="header modern-card fade-in">
          <div className="header-content">
            <h1 className="gradient-text neon-text floating">后台管理</h1>
            <div className="header-actions">
              <Link legacyBehavior href="/create">
                <a className="glass-button">✨ 发布文章</a>
              </Link>
            </div>
          </div>
        </div>
        <div className="modern-card fade-in">
          <div className="card-header">
            <h2 className="card-title gradient-text">所有文章</h2>
          </div>
          {loading && <div className="modern-loader"></div>}
          {error && <p style={{ color: 'red' }}>{error}</p>}
          <div className="article-list">
            {articles.map(article => (
              <article key={article.id} className="article-item modern-card">
                <Link legacyBehavior href={`/article/${article.slug}`}>
                  <a className="article-title gradient-text">{article.title}</a>
                </Link>
                <div className="card-meta">
                  <span className="gradient-text">🕐 {new Date(article.created_at).toLocaleDateString('zh-CN')}</span>
                  <span className="gradient-text">🔗 /{article.slug}</span>
                  {article.category && (
                    <span className="modern-tag">📂 {article.category}</span>
                  )}
                </div>
                <div className="card-actions">
                  <Link legacyBehavior href={`/edit/${article.slug}`}>
                    <a className="glass-button">编辑</a>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}