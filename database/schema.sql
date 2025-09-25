-- 流年观数据库设计
-- 支持文章管理、分类、标签、分页、管理员等功能

-- 删除旧表和视图（如果存在），确保从一个干净的状态开始
DROP VIEW IF EXISTS category_stats;
DROP VIEW IF EXISTS tag_stats;
DROP TABLE IF EXISTS articles;
DROP TABLE IF EXISTS admins;

-- 创建文章表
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

-- 创建管理员表
CREATE TABLE admins (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL, -- 存储哈希后的密码
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 创建索引以提高查询性能
CREATE INDEX idx_articles_slug ON articles(slug);
CREATE INDEX idx_articles_category ON articles(category);
CREATE INDEX idx_articles_status ON articles(status);
CREATE INDEX idx_articles_created_at ON articles(created_at DESC);

-- 创建更新时间触发器
CREATE TRIGGER update_articles_updated_at
  AFTER UPDATE ON articles
  FOR EACH ROW
BEGIN
  UPDATE articles SET updated_at = CURRENT_TIMESTAMP WHERE id = OLD.id;
END;

-- 插入示例文章数据
INSERT INTO articles (slug, title, content, category, tags, status, published_at) VALUES
('welcome-to-liunianguan', '欢迎来到流年观', '<h1>观自在，见流年</h1><p>这是一个记录生活、分享感悟的个人空间。</p>', '公告', '欢迎,流年观', 'published', CURRENT_TIMESTAMP),
('tech-sharing', '技术分享', '<h1>一些技术笔记</h1><p>这里会分享一些我在学习和工作中遇到的技术问题和解决方案。</p>', '技术', '编程,代码', 'published', CURRENT_TIMESTAMP);

-- 插入一个默认管理员
-- 密码是 'admin' 的SHA-256哈希值，请在生产环境中务必更改
INSERT INTO admins (username, password) VALUES ('admin', '8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918');