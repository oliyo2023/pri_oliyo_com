# 🚀 知识库系统部署指南

## 📋 部署前准备

### 1. Cloudflare 账户设置
1. 访问 [Cloudflare Dashboard](https://dash.cloudflare.com)
2. 创建或选择一个 Cloudflare 账户
3. 确保有 Pages 和 D1 数据库权限

### 2. 环境变量配置
在 `wrangler.toml` 中配置以下变量：

```toml
[vars]
API_KEY = "your-super-secret-api-key-here"
R2_PUBLIC_URL = "https://your-account-id.r2.cloudflarestorage.com/article-images"

[env.dev.vars]
API_KEY = "your-super-secret-api-key-here"
R2_PUBLIC_URL = "http://localhost:8788/article-images"
```

### 3. 数据库初始化
```bash
# 创建 D1 数据库
wrangler d1 create article-management-db

# 执行数据库迁移
wrangler d1 execute article-management-db --file=database/schema.sql
```

### 4. 存储桶配置（可选）
```bash
# 创建 R2 存储桶（用于图片上传）
wrangler r2 bucket create article-images
```

## 🛠️ 本地开发部署

### 方式一：分别启动
```bash
# 终端 1: 启动前端
npm run dev

# 终端 2: 启动后端
wrangler dev
```

### 方式二：使用启动脚本
```bash
# 运行启动脚本
chmod +x start-dev.sh
./start-dev.sh
```

## 🌐 生产环境部署

### 1. Cloudflare Pages 部署
1. 连接 GitHub 仓库到 Cloudflare Pages
2. 设置构建配置：
   - 构建命令：`npm run build`
   - 构建输出目录：`out`
   - 环境变量：`API_KEY=your-secret-key`

### 2. Cloudflare D1 数据库
1. 在 Cloudflare Dashboard 中创建 D1 数据库
2. 复制数据库 ID 到 `wrangler.toml`
3. 执行数据库迁移

### 3. Cloudflare R2 存储（可选）
1. 创建 R2 存储桶用于图片上传
2. 配置存储桶权限为公开读取
3. 更新 `wrangler.toml` 中的 R2 配置

## 🔧 故障排除

### 常见问题

#### 1. API 404 错误
**问题**：`GET /api/articles 404`
**解决方案**：
1. 确保 `next.config.js` 配置正确
2. 检查 API 文件是否存在于 `functions/api/`
3. 确认数据库已初始化

#### 2. 数据库连接错误
**问题**：`D1_ERROR: no such table: articles`
**解决方案**：
1. 运行数据库初始化脚本
2. 检查 `wrangler.toml` 中的数据库配置
3. 确认数据库 ID 正确

#### 3. 图片上传失败
**问题**：`Upload failed`
**解决方案**：
1. 确认 R2 存储桶已创建
2. 检查 R2 绑定配置
3. 验证 API 密钥

#### 4. 样式不生效
**问题**：页面样式异常
**解决方案**：
1. 检查 `styles/globals.css` 文件
2. 确认字体加载正常
3. 清除浏览器缓存

### 调试命令

```bash
# 检查 wrangler 配置
wrangler whoami

# 查看 D1 数据库列表
wrangler d1 list

# 查看 R2 存储桶列表
wrangler r2 bucket list

# 本地开发调试
wrangler dev --local

# 查看函数日志
wrangler tail
```

## 📊 性能监控

### 1. Cloudflare Analytics
- 在 Cloudflare Dashboard 中查看 Pages 分析
- 监控 API 函数性能
- 查看错误日志和指标

### 2. 数据库性能
```sql
-- 查看数据库统计
SELECT COUNT(*) as total_articles FROM articles;

-- 查看表结构
PRAGMA table_info(articles);

-- 查看索引使用情况
PRAGMA index_list(articles);
```

## 🔒 安全配置

### 1. API 密钥管理
- 使用强密码作为 API 密钥
- 定期更换 API 密钥
- 不要在客户端代码中硬编码密钥

### 2. CORS 配置
- 生产环境限制允许的域名
- 配置适当的 HTTP 方法
- 设置安全的头部策略

### 3. 数据库安全
- 定期备份数据库
- 监控数据库访问日志
- 设置适当的数据库权限

## 📈 扩展配置

### 1. 环境变量
```toml
[vars]
NODE_ENV = "production"
API_KEY = "your-production-key"
R2_PUBLIC_URL = "https://your-domain.com/images"
MAX_UPLOAD_SIZE = "5242880"  # 5MB
ALLOWED_IMAGE_TYPES = "image/jpeg,image/png,image/gif,image/webp"
```

### 2. 构建优化
```json
// package.json
{
  "scripts": {
    "build": "npx @cloudflare/next-on-pages",
    "dev": "next dev",
    "start": "next start"
  }
}
```

## 🤝 支持和反馈

如果遇到问题，请：

1. 查看 [故障排除](#-故障排除) 部分
2. 检查 Cloudflare Dashboard 中的错误日志
3. 在 GitHub Issues 中提交问题报告
4. 提供详细的错误信息和复现步骤

## 📝 更新日志

### v1.0.0 (2024-01-XX)
- ✅ 初始版本发布
- ✅ 完整的文章管理功能
- ✅ 现代化 UI 设计
- ✅ SEO 优化
- ✅ 图片上传功能
- ✅ 分页和搜索功能

---

**部署成功！🎉**

你的知识库系统已经准备就绪，可以开始使用了！

如有问题，请参考故障排除部分或联系技术支持。