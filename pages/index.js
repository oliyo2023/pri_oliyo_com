import { useEffect, useState } from 'react';
import Link from 'next/link';
import Head from 'next/head';

export default function Home() {
  const [articles, setArticles] = useState([]);
  const [filteredArticles, setFilteredArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [itemsPerPage] = useState(10);

  const fetchArticles = async (page = 1) => {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: itemsPerPage.toString()
      });

      if (selectedCategory) params.append('category', selectedCategory);
      if (selectedTag) params.append('tag', selectedTag);

      const res = await fetch(`/api/articles?${params}`);
      if (!res.ok) {
        throw new Error(`Failed to fetch articles: ${res.status}`);
      }
      const data = await res.json();

      setArticles(data.articles || []);
      setFilteredArticles(data.articles || []);
      setTotalPages(data.pagination?.totalPages || 1);
      setTotalItems(data.pagination?.totalItems || 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArticles(currentPage);
  }, [currentPage, selectedCategory, selectedTag]);

  // 搜索过滤逻辑（本地过滤）
  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredArticles(articles);
    } else {
      const filtered = articles.filter(article =>
        article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        article.slug.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredArticles(filtered);
    }
  }, [searchTerm, articles]);

  // 获取所有分类
  const categories = [...new Set(articles.map(article => article.category).filter(Boolean))];

  // 获取所有标签
  const allTags = [...new Set(
    articles.flatMap(article =>
      article.tags || []
    )
  )];

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setSelectedTag('');
    setCurrentPage(1);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    setLoading(true);
  };

  if (loading) {
    return (
      <>
        <Head>
          <title>知识库 - 现代化文章管理系统</title>
          <meta name="description" content="一个现代化的文章管理系统，支持文章创建、编辑、查看等功能" />
        </Head>
        <div className="app">
          <div className="container">
            <div className="status-message status-loading">
              <div className="loading-spinner"></div>
              加载中...
            </div>
          </div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Head>
          <title>错误 - 知识库</title>
          <meta name="description" content="加载文章时出现错误" />
        </Head>
        <div className="app">
          <div className="container">
            <div className="status-message status-error">
              ❌ 错误: {error}
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Head>
        <title>知识库 - 现代化文章管理系统</title>
        <meta name="description" content="一个现代化的文章管理系统，支持文章创建、编辑、查看等功能。包含技术文章、生活分享、学习笔记等多种类型的优质内容。" />
        <meta name="keywords" content="知识库,文章管理,博客,文档,技术文章,学习笔记,生活分享" />
        <meta name="author" content="知识库系统" />

        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content="知识库 - 现代化文章管理系统" />
        <meta property="og:description" content="一个现代化的文章管理系统，支持文章创建、编辑、查看等功能。包含技术文章、生活分享、学习笔记等多种类型的优质内容。" />
        <meta property="og:site_name" content="知识库" />

        {/* Twitter */}
        <meta property="twitter:card" content="summary_large_image" />
        <meta property="twitter:title" content="知识库 - 现代化文章管理系统" />
        <meta property="twitter:description" content="一个现代化的文章管理系统，支持文章创建、编辑、查看等功能。包含技术文章、生活分享、学习笔记等多种类型的优质内容。" />

        {/* 结构化数据 */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              "name": "知识库",
              "description": "一个现代化的文章管理系统，支持文章创建、编辑、查看等功能",
              "url": process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000",
              "potentialAction": {
                "@type": "SearchAction",
                "target": {
                  "@type": "EntryPoint",
                  "urlTemplate": `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/?search={search_term_string}`
                },
                "query-input": "required name=search_term_string"
              }
            })
          }}
        />

        {/* 网站地图链接 */}
        <link rel="canonical" href={process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"} />
      </Head>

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
                <span>共 {totalItems} 篇文章</span>
              </div>
            </div>

            {/* 搜索和过滤区域 */}
            <div className="filters-section" style={{ marginBottom: '2rem' }}>
              <div className="form-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
                <div className="form-group">
                  <label htmlFor="search">🔍 搜索文章</label>
                  <input
                    type="text"
                    id="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="输入标题或标识符进行搜索..."
                    style={{
                      padding: '0.75rem 1rem',
                      border: '2px solid var(--border-color)',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '1rem',
                      transition: 'all 0.2s ease',
                      background: 'white'
                    }}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="category">📂 分类筛选</label>
                  <select
                    id="category"
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    style={{
                      padding: '0.75rem 1rem',
                      border: '2px solid var(--border-color)',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '1rem',
                      transition: 'all 0.2s ease',
                      background: 'white'
                    }}
                  >
                    <option value="">全部分类</option>
                    {categories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="tag">🏷️ 标签筛选</label>
                  <select
                    id="tag"
                    value={selectedTag}
                    onChange={(e) => setSelectedTag(e.target.value)}
                    style={{
                      padding: '0.75rem 1rem',
                      border: '2px solid var(--border-color)',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '1rem',
                      transition: 'all 0.2s ease',
                      background: 'white'
                    }}
                  >
                    <option value="">全部标签</option>
                    {allTags.map(tag => (
                      <option key={tag} value={tag}>{tag}</option>
                    ))}
                  </select>
                </div>
              </div>

              {(searchTerm || selectedCategory || selectedTag) && (
                <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                  <button
                    onClick={clearFilters}
                    className="btn btn-secondary"
                  >
                    🧹 清空筛选
                  </button>
                </div>
              )}
            </div>

            <div className="article-list">
              {filteredArticles.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">
                    {searchTerm || selectedCategory || selectedTag ? '🔍' : '📝'}
                  </div>
                  <h3>
                    {searchTerm || selectedCategory || selectedTag ? '未找到匹配的文章' : '暂无文章'}
                  </h3>
                  <p>
                    {searchTerm || selectedCategory || selectedTag
                      ? '没有找到匹配条件的文章，尝试调整筛选条件吧！'
                      : '来发布第一篇文章吧！'
                    }
                  </p>
                  {(searchTerm || selectedCategory || selectedTag) && (
                    <button
                      onClick={clearFilters}
                      className="btn btn-secondary"
                      style={{ marginTop: '1rem' }}
                    >
                      清空筛选
                    </button>
                  )}
                </div>
              ) : (
                filteredArticles.map(article => (
                  <article key={article.id} className="article-item">
                    <Link href="/article/[slug]" as={`/article/${article.slug}`}>
                      <a className="article-title">{article.title}</a>
                    </Link>
                    <div className="article-excerpt">
                      点击查看文章详情...
                    </div>
                    <div className="card-meta">
                      <span>🕐 {new Date(article.created_at).toLocaleDateString('zh-CN')}</span>
                      <span>🔗 /{article.slug}</span>
                      {article.category && (
                        <span>📂 {article.category}</span>
                      )}
                    </div>
                    {article.tags && article.tags.length > 0 && (
                      <div className="article-tags" style={{ marginTop: '0.5rem' }}>
                        {article.tags.map((tag, index) => (
                          <span
                            key={index}
                            className="tag"
                            style={{
                              display: 'inline-block',
                              background: 'var(--secondary-color)',
                              color: 'var(--text-secondary)',
                              padding: '0.25rem 0.5rem',
                              borderRadius: 'var(--radius-sm)',
                              fontSize: '0.75rem',
                              marginRight: '0.5rem',
                              marginBottom: '0.25rem'
                            }}
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </article>
                ))
              )}
            </div>

            {/* 分页控件 */}
            {totalPages > 1 && (
              <div className="pagination" style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '0.5rem',
                marginTop: '2rem',
                padding: '1rem'
              }}>
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage <= 1}
                  className="btn btn-secondary"
                  style={{ padding: '0.5rem 1rem' }}
                >
                  ← 上一页
                </button>

                <span style={{
                  padding: '0.5rem 1rem',
                  color: 'var(--text-secondary)',
                  fontSize: '0.875rem'
                }}>
                  第 {currentPage} 页，共 {totalPages} 页
                </span>

                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage >= totalPages}
                  className="btn btn-secondary"
                  style={{ padding: '0.5rem 1rem' }}
                >
                  下一页 →
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}