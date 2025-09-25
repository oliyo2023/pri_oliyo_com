import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';

export default function CreateArticle() {
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('');
  const [tags, setTags] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadedImages, setUploadedImages] = useState([]);
  const router = useRouter();

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);

      const apiKey = process.env.NEXT_PUBLIC_API_KEY || process.env.API_KEY || 'your-super-secret-api-key-here';
      const response = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`
        },
        body: formData
      });

      if (!response.ok) {
        throw new Error('图片上传失败');
      }

      const result = await response.json();
      const imageMarkdown = `![${result.data.originalName}](${result.data.url})`;
      setContent(prev => prev + '\n\n' + imageMarkdown);
      setUploadedImages(prev => [...prev, result.data]);
    } catch (err) {
      setError('图片上传失败: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  const insertImagePlaceholder = () => {
    const placeholder = '![图片描述](图片链接)';
    setContent(prev => prev + '\n\n' + placeholder);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const apiKey = process.env.NEXT_PUBLIC_API_KEY || process.env.API_KEY || 'your-super-secret-api-key-here';

      const response = await fetch('/api/article', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({ slug, title, content, category, tags })
      });

      if (!response.ok) {
        throw new Error(`发布失败: ${response.status}`);
      }

      setSuccess(true);
      // 重置表单
      setTitle('');
      setSlug('');
      setContent('');
      setCategory('');
      setTags('');
      setUploadedImages([]);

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
            <Link legacyBehavior href="/">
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
              <label htmlFor="category">📂 文章分类</label>
              <input
                type="text"
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="请输入文章分类（如：技术、前端、后端、生活等）..."
              />
              <small style={{ color: 'var(--text-secondary)', marginTop: '0.25rem', display: 'block' }}>
                可选，用于对文章进行分类管理
              </small>
            </div>

            <div className="form-group">
              <label htmlFor="tags">🏷️ 文章标签</label>
              <input
                type="text"
                id="tags"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="请输入标签，用逗号分隔（如：React,JavaScript,教程）..."
              />
              <small style={{ color: 'var(--text-secondary)', marginTop: '0.25rem', display: 'block' }}>
                可选，用逗号分隔多个标签，便于搜索和分类
              </small>
            </div>

            <div className="form-group">
              <label htmlFor="content">📄 文章内容</label>
              <div style={{ marginBottom: '1rem', display: 'flex', gap: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => document.getElementById('image-upload').click()}
                  disabled={uploading}
                  className="btn btn-secondary"
                  style={{ fontSize: '0.875rem' }}
                >
                  {uploading ? (
                    <>
                      <div className="loading-spinner" style={{ marginRight: '0.5rem' }}></div>
                      上传中...
                    </>
                  ) : (
                    '🖼️ 上传图片'
                  )}
                </button>
                <button
                  type="button"
                  onClick={insertImagePlaceholder}
                  className="btn btn-secondary"
                  style={{ fontSize: '0.875rem' }}
                >
                  📝 插入图片
                </button>
                <input
                  id="image-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  style={{ display: 'none' }}
                />
              </div>
              <textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="请输入文章内容...支持Markdown格式&#10;&#10;💡 提示：&#10;- 使用 # 标题&#10;- 使用 **粗体** 和 *斜体*&#10;- 使用 [链接](URL) 添加链接&#10;- 使用 ![描述](图片链接) 插入图片"
                rows="20"
                required
              />
              <small style={{ color: 'var(--text-secondary)', marginTop: '0.25rem', display: 'block' }}>
                支持 Markdown 语法：# 标题、**粗体**、*斜体*、[链接](url)、![图片](url)、代码块等
              </small>
            </div>

            {/* 已上传的图片预览 */}
            {uploadedImages.length > 0 && (
              <div className="form-group">
                <label>📸 已上传的图片</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                  {uploadedImages.map((image, index) => (
                    <div key={index} style={{
                      border: '1px solid var(--border-color)',
                      borderRadius: 'var(--radius-md)',
                      padding: '0.5rem',
                      background: 'var(--secondary-color)'
                    }}>
                      <img
                        src={image.url}
                        alt={image.originalName}
                        style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: 'var(--radius-sm)' }}
                      />
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                        {image.originalName}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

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
              <Link legacyBehavior href="/">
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