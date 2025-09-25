import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Head from 'next/head';
import ImagePlaceholder from '../../components/ImagePlaceholder';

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
    return (
      <>
        <Head>
          <title>加载中 - 知识库</title>
          <meta name="description" content="文章加载中..." />
        </Head>
        <div className="app">
          <div className="container">
            <div className="status-message status-loading">
              <div className="loading-spinner"></div>
              加载文章中...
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
          <title>文章未找到 - 知识库</title>
          <meta name="description" content="抱歉，找不到您要查找的文章" />
        </Head>
        <div className="app">
          <div className="container">
            <div className="breadcrumb fade-in">
              <div className="breadcrumb-nav">
                <Link legacyBehavior href="/">
                  <a className="breadcrumb-link">🏠 首页</a>
                </Link>
                <span className="breadcrumb-separator">›</span>
                <span className="breadcrumb-current">❌ 错误</span>
              </div>
            </div>
            <div className="status-message status-error">
              ❌ {error}
            </div>
          </div>
        </div>
      </>
    );
  }

  if (!article) {
    return (
      <>
        <Head>
          <title>文章未找到 - 知识库</title>
          <meta name="description" content="抱歉，找不到您要查找的文章" />
        </Head>
        <div className="app">
          <div className="container">
            <div className="breadcrumb fade-in">
              <div className="breadcrumb-nav">
                <Link legacyBehavior href="/">
                  <a className="breadcrumb-link">🏠 首页</a>
                </Link>
                <span className="breadcrumb-separator">›</span>
                <span className="breadcrumb-current">📄 文章</span>
              </div>
            </div>
            <div className="status-message status-error">
              ❌ 文章未找到
            </div>
          </div>
        </div>
      </>
    );
  }

  // 生成文章摘要
  const getArticleExcerpt = (content) => {
    // 移除HTML标签
    const textContent = content.replace(/<[^>]*>/g, '');
    // 截取前150个字符
    return textContent.length > 150 ? textContent.substring(0, 150) + '...' : textContent;
  };

  const articleUrl = `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/article/${slug}`;
  const excerpt = getArticleExcerpt(article.content);

  return (
    <>
      <Head>
        <title>{article.title} - 知识库</title>
        <meta name="description" content={excerpt} />
        <meta name="keywords" content={`${article.title},${article.category || ''},${article.tags ? article.tags.join(',') : ''},知识库,文章`} />
        <meta name="author" content="知识库系统" />

        {/* Open Graph / Facebook */}
        <meta property="og:type" content="article" />
        <meta property="og:title" content={article.title} />
        <meta property="og:description" content={excerpt} />
        <meta property="og:url" content={articleUrl} />
        <meta property="og:site_name" content="知识库" />
        <meta property="og:image" content="https://source.unsplash.com/1200x630/?knowledge,education,books,learning" />
        <meta property="article:published_time" content={article.created_at} />
        <meta property="article:modified_time" content={article.updated_at} />
        {article.category && <meta property="article:section" content={article.category} />}
        {article.tags && article.tags.map((tag, index) => (
          <meta key={index} property="article:tag" content={tag} />
        ))}

        {/* Twitter */}
        <meta property="twitter:card" content="summary_large_image" />
        <meta property="twitter:title" content={article.title} />
        <meta property="twitter:description" content={excerpt} />
        <meta property="twitter:url" content={articleUrl} />
        <meta property="twitter:image" content="https://source.unsplash.com/1200x630/?knowledge,education,books,learning" />

        {/* 结构化数据 */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Article",
              "headline": article.title,
              "description": excerpt,
              "author": {
                "@type": "Organization",
                "name": "知识库系统"
              },
              "publisher": {
                "@type": "Organization",
                "name": "知识库",
                "logo": {
                  "@type": "ImageObject",
                  "url": `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/logo.png`
                }
              },
              "datePublished": article.created_at,
              "dateModified": article.updated_at,
              "mainEntityOfPage": {
                "@type": "WebPage",
                "@id": articleUrl
              },
              "articleSection": article.category || "未分类",
              "keywords": article.tags ? article.tags.join(", ") : ""
            })
          }}
        />

        {/* 网站地图链接 */}
        <link rel="canonical" href={articleUrl} />
      </Head>

      <div className="app">
        {/* 粒子背景效果 */}
        <div className="particles" id="article-particles"></div>
        
        <div className="container">
          <div className="breadcrumb modern-card fade-in">
            <div className="breadcrumb-nav">
              <Link legacyBehavior href="/">
                <a className="breadcrumb-link gradient-text">🏠 首页</a>
              </Link>
              <span className="breadcrumb-separator gradient-text">›</span>
              <span className="breadcrumb-current gradient-text">📄 {article.title}</span>
            </div>
          </div>

          <article className="modern-card fade-in">
            <div className="card-header">
              <h1 className="card-title gradient-text neon-text floating">{article.title}</h1>
              <div className="card-meta">
                <span className="gradient-text">🕐 {new Date(article.created_at).toLocaleDateString('zh-CN')}</span>
                {article.updated_at !== article.created_at && (
                  <span className="gradient-text">✏️ {new Date(article.updated_at).toLocaleDateString('zh-CN')} 更新</span>
                )}
                {article.category && (
                  <span className="modern-tag">📂 {article.category}</span>
                )}
              </div>
            </div>

            {/* 文章标签 */}
            {article.tags && article.tags.length > 0 && (
              <div className="article-tags" style={{ marginBottom: '1rem' }}>
                {article.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="modern-tag floating"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            <div className="article-content">
              <div dangerouslySetInnerHTML={{ __html: article.content }} />
            </div>

            <div className="card-actions">
              <Link legacyBehavior href={`/edit/${slug}`}>
                <a className="glass-button">
                  ✏️ 编辑文章
                </a>
              </Link>
              <Link legacyBehavior href="/">
                <a className="glass-button">
                  ← 返回首页
                </a>
              </Link>
            </div>
          </article>
        </div>
      </div>
    </>
  );
}