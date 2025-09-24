-- 知识库数据库优化设计
-- 支持文章管理、分类、标签、分页等功能

-- 删除旧表（如果存在）
DROP TABLE IF EXISTS articles;

-- 创建优化后的文章表
CREATE TABLE articles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  excerpt TEXT, -- 文章摘要
  category TEXT, -- 文章分类
  tags TEXT, -- 标签，逗号分隔
  status TEXT DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived')),
  view_count INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  published_at DATETIME -- 发布日期
);

-- 创建索引以提高查询性能
CREATE INDEX idx_articles_slug ON articles(slug);
CREATE INDEX idx_articles_category ON articles(category);
CREATE INDEX idx_articles_status ON articles(status);
CREATE INDEX idx_articles_created_at ON articles(created_at DESC);
CREATE INDEX idx_articles_published_at ON articles(published_at DESC);

-- 创建标签索引（用于标签搜索）
CREATE INDEX idx_articles_tags ON articles(tags);

-- 创建复合索引（用于分类+时间排序）
CREATE INDEX idx_articles_category_created ON articles(category, created_at DESC);
CREATE INDEX idx_articles_status_created ON articles(status, created_at DESC);

-- 创建更新时间触发器
CREATE TRIGGER update_articles_updated_at
  AFTER UPDATE ON articles
  WHEN NEW.updated_at = OLD.updated_at
BEGIN
  UPDATE articles SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

-- 插入一些示例数据
INSERT INTO articles (slug, title, content, category, tags, status, published_at) VALUES
('welcome-to-knowledge-base', '欢迎使用知识库', '<h1>欢迎使用知识库</h1><p>这是一个现代化的文章管理系统，支持文章创建、编辑、查看等功能。</p><h2>主要功能</h2><ul><li>📝 文章管理</li><li>🏷️ 分类和标签</li><li>🔍 搜索功能</li><li>📄 分页浏览</li></ul>', '公告', '知识库,介绍,欢迎', 'published', CURRENT_TIMESTAMP),

('getting-started-guide', '快速开始指南', '<h1>快速开始指南</h1><p>学习如何使用知识库系统创建和管理您的文章。</p><h2>第一步：创建文章</h2><p>点击右上角的"发布文章"按钮开始创建您的第一篇文章。</p><h2>第二步：编辑文章</h2><p>创建后可以随时编辑文章内容、分类和标签。</p>', '教程', '指南,教程,开始', 'published', CURRENT_TIMESTAMP),

('markdown-syntax-guide', 'Markdown语法指南', '<h1>Markdown语法指南</h1><p>学习使用Markdown语法编写美观的文章。</p><h2>标题</h2><pre><code># 一级标题\n## 二级标题\n### 三级标题</code></pre><h2>文本格式</h2><p><strong>粗体文本</strong>和<em>斜体文本</em></p>', '技术', 'Markdown,语法,教程', 'published', CURRENT_TIMESTAMP);

-- 创建分类统计视图
CREATE VIEW category_stats AS
SELECT
  category,
  COUNT(*) as article_count,
  AVG(LENGTH(content)) as avg_content_length,
  MAX(created_at) as latest_article_date
FROM articles
WHERE category IS NOT NULL AND status = 'published'
GROUP BY category
ORDER BY article_count DESC;

-- 创建标签统计视图
CREATE VIEW tag_stats AS
SELECT
  tag,
  COUNT(*) as usage_count
FROM (
  SELECT DISTINCT TRIM(value) as tag
  FROM articles, json_each('["' || REPLACE(tags, ',', '","') || '"]')
  WHERE tags IS NOT NULL AND tags != '' AND status = 'published'
)
WHERE tag != ''
GROUP BY tag
ORDER BY usage_count DESC;