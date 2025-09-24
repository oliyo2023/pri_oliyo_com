import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';

export default function CreateArticle() {
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // 获取API密钥（在实际应用中，这应该更安全地处理）
      const apiKey = process.env.NEXT_PUBLIC_API_KEY || process.env.API_KEY || 'your-super-secret-api-key-here';

      const response = await fetch('/api/article', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({ slug, title, content })
      });

      if (!response.ok) {
        throw new Error(`发布失败: ${response.status}`);
      }

      setSuccess(true);
      // 重置表单
      setTitle('');
      setSlug('');
      setContent('');

      // 3秒后跳转到首页
      setTimeout(() => {
        router.push('/');
      }, 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <div className="container">
        <div className="breadcrumb fade-in">
          <div className="breadcrumb-nav">
            <Link href="/">
              <a className="breadcrumb-link">🏠 首页</a>
            </Link>
            <span className="breadcrumb-separator">›</span>
            <span className="breadcrumb-current">✍️ 发布文章</span>
          </div>
        </div>

        <div className="article-form fade-in">
          <div className="card-header">
            <h1 className="card-title">✨ 发布新文章</h1>
          </div>

          {success && (
            <div className="status-message status-success">
              ✅ 文章发布成功！3秒后自动跳转到首页...
            </div>
          )}

          {error && (
            <div className="status-message status-error">
              ❌ 错误: {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="form-grid">
            <div className="form-group">
              <label htmlFor="title">📝 文章标题</label>
              <input
                type="text"
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="请输入文章标题..."
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="slug">🔗 文章标识符 (URL)</label>
              <input
                type="text"
                id="slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="请输入URL标识符..."
                required
              />
              <small style={{ color: 'var(--text-secondary)', marginTop: '0.25rem', display: 'block' }}>
                建议使用英文或数字组合，作为文章的唯一标识
              </small>
            </div>

            <div className="form-group">
              <label htmlFor="content">📄 文章内容</label>
              <textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="请输入文章内容...支持Markdown格式"
                rows="15"
                required
              />
              <small style={{ color: 'var(--text-secondary)', marginTop: '0.25rem', display: 'block' }}>
                支持 Markdown 语法：# 标题、**粗体**、*斜体*、[链接](url)、代码块等
              </small>
            </div>

            <div className="form-group" style={{ flexDirection: 'row', gap: '1rem' }}>
              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary"
                style={{ flex: 1 }}
              >
                {loading ? (
                  <>
                    <div className="loading-spinner" style={{ marginRight: '0.5rem' }}></div>
                    发布中...
                  </>
                ) : (
                  '🚀 发布文章'
                )}
              </button>
              <Link href="/">
                <a className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>
                  取消
                </a>
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}