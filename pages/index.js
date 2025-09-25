import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import Head from 'next/head';
import ImagePlaceholder from '../components/ImagePlaceholder';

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
  const [heroImage, setHeroImage] = useState(null);
  const [visibleArticles, setVisibleArticles] = useState(new Set());
  const articleGridRef = useRef(null);

  // 模拟获取英雄图片
  useEffect(() => {
    // 使用本地英雄图片
    setHeroImage('/images/hero-bg.jpg');
  }, []);

  // 用于处理文章卡片的可见性动画
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = parseInt(entry.target.dataset.index);
            setVisibleArticles(prev => new Set([...prev, index]));
          }
        });
      },
      { threshold: 0.1, rootMargin: '50px' }
    );

    const articleCards = articleGridRef.current?.querySelectorAll('.article-card');
    articleCards?.forEach((card, index) => {
      card.dataset.index = index;
      observer.observe(card);
    });

    return () => {
      observer.disconnect();
    };
  }, [filteredArticles]);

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
      // 重置可见文章集合，以便新加载的文章也能触发动画
      setVisibleArticles(new Set());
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
      // 重置可见文章集合
      setVisibleArticles(new Set());
    } else {
      const filtered = articles.filter(article =>
        article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        article.slug.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (article.excerpt && article.excerpt.toLowerCase().includes(searchTerm.toLowerCase()))
      );
      setFilteredArticles(filtered);
      // 重置可见文章集合
      setVisibleArticles(new Set());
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
    // 滚动到文章列表顶部
    window.scrollTo({ top: document.querySelector('.article-list-section')?.offsetTop || 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <>
        <Head>
          <title>流年观 - 现代化知识库</title>
          <meta name="description" content="一个现代化的知识库系统，支持文章创建、编辑、查看等功能" />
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
        <title>流年观 - 现代化知识库</title>
        <meta name="description" content="一个现代化的知识库系统，支持文章创建、编辑、查看等功能。包含技术文章、生活分享、学习笔记等多种类型的优质内容。" />
        <meta name="keywords" content="知识库,文章管理,博客,文档,技术文章,学习笔记,生活分享" />
        <meta name="author" content="知识库系统" />

        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content="流年观 - 现代化知识库" />
        <meta property="og:description" content="一个现代化的知识库系统，支持文章创建、编辑、查看等功能。包含技术文章、生活分享、学习笔记等多种类型的优质内容。" />
        <meta property="og:image" content="/images/hero-bg.jpg" />
        <meta property="og:site_name" content="流年观" />

        {/* Twitter */}
        <meta property="twitter:card" content="summary_large_image" />
        <meta property="twitter:title" content="流年观 - 现代化知识库" />
        <meta property="twitter:description" content="一个现代化的知识库系统，支持文章创建、编辑、查看等功能。包含技术文章、生活分享、学习笔记等多种类型的优质内容。" />
        <meta property="twitter:image" content="/images/hero-bg.jpg" />

        {/* 结构化数据 */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              "name": "流年观",
              "description": "一个现代化的知识库系统，支持文章创建、编辑、查看等功能",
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
        {/* 粒子背景效果 */}
        <div className="particles" id="particles"></div>
        
        {/* 英雄区域 */}
        <section className="hero-section">
          <div className="hero-content">
            <div className="hero-text">
              <h1 className="gradient-text neon-text floating">流年观</h1>
              <p className="gradient-text">洞察世界，记录生活，分享知识</p>
              <div className="hero-stats">
                <div className="stat-item modern-card">
                  <span className="stat-number gradient-text">{totalItems}</span>
                  <span className="stat-label">篇文章</span>
                </div>
                <div className="stat-item modern-card">
                  <span className="stat-number gradient-text">{categories.length}</span>
                  <span className="stat-label">个分类</span>
                </div>
                <div className="stat-item modern-card">
                  <span className="stat-number gradient-text">{allTags.length}</span>
                  <span className="stat-label">个标签</span>
                </div>
              </div>
            </div>
            <div className="hero-image modern-card">
              {heroImage ? (
                <img 
                  src={heroImage} 
                  alt="流年观知识库" 
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <ImagePlaceholder 
                  type="hero" 
                  width={1200} 
                  height={400} 
                  alt="流年观知识库" 
                />
              )}
            </div>
          </div>
        </section>

        {/* 主要内容区域 */}
        <div className="container">
          {/* 搜索和过滤区域 */}
          <section className="search-filters-section">
            <div className="modern-card search-card">
              <div className="form-grid search-grid">
                <div className="form-group">
                  <label htmlFor="search" className="gradient-text">🔍 搜索文章</label>
                  <input
                    type="text"
                    id="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="输入标题、内容或标识符进行搜索..."
                    className="modern-input"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="category" className="gradient-text">📂 分类筛选</label>
                  <select
                    id="category"
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="modern-input"
                  >
                    <option value="">全部分类</option>
                    {categories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="tag" className="gradient-text">🏷️ 标签筛选</label>
                  <select
                    id="tag"
                    value={selectedTag}
                    onChange={(e) => setSelectedTag(e.target.value)}
                    className="modern-input"
                  >
                    <option value="">全部标签</option>
                    {allTags.map(tag => (
                      <option key={tag} value={tag}>{tag}</option>
                    ))}
                  </select>
                </div>
              </div>

              {(searchTerm || selectedCategory || selectedTag) && (
                <div className="filter-actions">
                  <button
                    onClick={clearFilters}
                    className="glass-button"
                  >
                    🧹 清空筛选
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* 文章列表区域 */}
          <section className="article-list-section">
            <div className="section-header">
              <h2 className="section-title gradient-text neon-text">📚 精选文章</h2>
              <div className="section-meta">
                <span className="gradient-text">共 {filteredArticles.length} 篇文章</span>
              </div>
            </div>

            {filteredArticles.length === 0 ? (
              <div className="empty-state modern-card">
                <div className="empty-state-icon floating">
                  {searchTerm || selectedCategory || selectedTag ? '🔍' : '📝'}
                </div>
                <h3 className="gradient-text">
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
                    className="glass-button"
                    style={{ marginTop: '1rem' }}
                  >
                    清空筛选
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="article-grid" ref={articleGridRef}>
                  {filteredArticles.map((article, index) => (
                    <article
                      key={article.id}
                      className={`article-card modern-card ${visibleArticles.has(index) ? 'visible' : ''}`}
                    >
                      <Link legacyBehavior href="/article/[slug]" as={`/article/${article.slug}`}>
                        <a className="article-link">
                          <div className="article-image">
                            {article.image ? (
                              <img
                                src={article.image}
                                alt={article.title}
                                style={{width: '100%', height: '100%', objectFit: 'cover'}}
                              />
                            ) : (
                              <ImagePlaceholder 
                                type="article" 
                                width={400} 
                                height={200} 
                                alt={article.title} 
                              />
                            )}
                          </div>
                          <div className="article-content">
                            <h3 className="article-title gradient-text">{article.title}</h3>
                            <p className="article-excerpt">
                              {article.excerpt || '点击查看详情...'}
                            </p>
                            <div className="article-meta">
                              <span className="article-date">🕐 {new Date(article.created_at).toLocaleDateString('zh-CN')}</span>
                              <span className="article-slug">🔗 {article.slug}</span>
                            </div>
                            {article.category && (
                              <span className="modern-tag">📂 {article.category}</span>
                            )}
                            {article.tags && article.tags.length > 0 && (
                              <div className="article-tags">
                                {article.tags.map((tag, tagIndex) => (
                                  <span
                                    key={tagIndex}
                                    className="modern-tag"
                                  >
                                    #{tag}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </a>
                      </Link>
                    </article>
                  ))}
                </div>

                {/* 分页控件 */}
                {totalPages > 1 && (
                  <div className="pagination-section">
                    <div className="pagination modern-card">
                      <button
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage <= 1}
                        className="glass-button pagination-btn"
                      >
                        ← 上一页
                      </button>

                      <div className="pagination-info">
                        <span className="pagination-text gradient-text">
                          第 {currentPage} 页，共 {totalPages} 页
                        </span>
                      </div>

                      <button
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage >= totalPages}
                        className="glass-button pagination-btn"
                      >
                        下一页 →
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </section>
        </div>

        {/* 页脚 */}
        <footer className="main-footer modern-card">
          <div className="container">
            <div className="footer-content">
              <div className="footer-section">
                <h4 className="gradient-text neon-text">流年观</h4>
                <p>记录生活，分享知识</p>
              </div>
              <div className="footer-section">
                <h4 className="gradient-text">快速链接</h4>
                <ul>
                  <li><Link legacyBehavior href="/"><a className="gradient-text">首页</a></Link></li>
                  <li><Link legacyBehavior href="/create"><a className="gradient-text">创建文章</a></Link></li>
                </ul>
              </div>
              <div className="footer-section">
                <h4 className="gradient-text">联系方式</h4>
                <p>邮箱: contact@liunian.com</p>
                <p>微信: liunian_view</p>
              </div>
            </div>
            <div className="footer-bottom">
              <p className="gradient-text">&copy; 2025 流年观. 保留所有权利.</p>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}