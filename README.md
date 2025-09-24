# Article Management Pages - 知识库系统

这是一个功能完整、现代化的文章管理系统，基于 Next.js + Cloudflare Pages 构建。系统采用前后端分离架构，提供完整的文章管理功能。

## ✨ 主要特性

### 🎨 现代化UI设计
- 响应式设计，适配各种屏幕尺寸
- 现代化的卡片式布局
- 优雅的动画效果和过渡
- 直观的用户界面和交互

### 📝 完整的文章管理
- ✅ 文章创建、编辑、查看
- ✅ 文章分类和标签系统
- ✅ 富文本编辑支持
- ✅ Markdown语法支持

### 🔍 强大的搜索和过滤
- ✅ 全文搜索（标题和标识符）
- ✅ 按分类筛选
- ✅ 按标签筛选
- ✅ 组合筛选条件

### 📄 分页支持
- ✅ 高效的分页查询
- ✅ 可配置的每页文章数量
- ✅ 友好的分页控件

### 🔒 安全可靠
- ✅ API密钥认证
- ✅ 输入验证和清理
- ✅ SQL注入防护
- ✅ XSS防护

### 🚀 SEO优化
- ✅ 动态SEO元数据
- ✅ Open Graph支持
- ✅ Twitter Card支持
- ✅ 结构化数据（JSON-LD）
- ✅ 规范的HTML结构

## 🏗️ 技术架构

### 前端技术栈
- **Next.js 14** - React全栈框架
- **React 18** - 用户界面库
- **Tailwind CSS** - 现代化样式系统
- **Inter Font** - 现代字体

### 后端技术栈
- **Cloudflare Pages Functions** - 无服务器函数
- **Cloudflare D1** - SQLite数据库
- **RESTful API** - 标准API设计

### 数据库设计
- **优化表结构** - 支持分类、标签、状态等
- **高效索引** - 提高查询性能
- **数据完整性** - 约束和触发器
- **统计视图** - 分类和标签统计

## 📁 项目结构

```
pages-project/
├── functions/          # Cloudflare Pages Functions API
│   └── api/
│       ├── articles.js      # 文章列表API（支持搜索、分页、筛选）
│       ├── article.js       # 文章创建API（支持分类、标签）
│       └── article/
│           └── [slug].js    # 文章详情/更新/删除API
├── pages/             # Next.js 页面路由
│   ├── _app.js        # 全局配置和SEO
│   ├── index.js       # 首页（文章列表+搜索+筛选+分页）
│   ├── create.js      # 文章创建页面
│   ├── edit/[slug].js # 文章编辑页面
│   └── article/[slug].js # 文章详情页面
├── styles/            # 现代化样式
│   └── globals.css    # 全局样式和设计系统
├── database/          # 数据库设计
│   └── schema.sql     # 优化数据库结构
└── public/            # 静态资源
```

## 🚀 快速开始

### 环境要求
- Node.js 18+
- Cloudflare 账户
- D1 数据库

### 本地开发

1. **克隆项目**
   ```bash
   git clone <repository-url>
   cd pages-project
   ```

2. **安装依赖**
   ```bash
   npm install
   ```

3. **配置环境变量**
   ```bash
   # .env.local
   NEXT_PUBLIC_API_KEY=your-super-secret-api-key-here
   NEXT_PUBLIC_BASE_URL=http://localhost:3000
   ```

4. **启动开发服务器**
   ```bash
   npm run dev
   ```

5. **访问应用**
   打开浏览器访问 `http://localhost:3000`

### 数据库设置

1. **创建D1数据库**
   ```bash
   # 在Cloudflare Dashboard中创建D1数据库
   wrangler d1 create article-management-db
   ```

2. **应用数据库结构**
   ```bash
   # 执行数据库迁移
   wrangler d1 execute article-management-db --file=database/schema.sql
   ```

3. **更新配置**
   ```toml
   # wrangler.toml
   [[ d1_databases ]]
   binding = "DB"
   database_name = "article-management-db"
   database_id = "your-d1-database-id-here"
   ```

## 📚 API接口

### 文章列表
```http
GET /api/articles?page=1&limit=10&category=技术&tag=React
```

**响应格式：**
```json
{
  "articles": [
    {
      "id": 1,
      "slug": "article-slug",
      "title": "文章标题",
      "category": "技术",
      "tags": ["React", "JavaScript"],
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-01T00:00:00Z"
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalItems": 50,
    "itemsPerPage": 10,
    "hasNext": true,
    "hasPrev": false
  }
}
```

### 创建文章
```http
POST /api/article
Authorization: Bearer your-api-key
Content-Type: application/json

{
  "slug": "my-article",
  "title": "我的文章",
  "content": "文章内容...",
  "category": "技术",
  "tags": "React,JavaScript,教程"
}
```

### 更新文章
```http
PUT /api/article/my-article
Authorization: Bearer your-api-key
Content-Type: application/json

{
  "title": "更新后的标题",
  "content": "更新后的内容...",
  "category": "前端",
  "tags": "React,TypeScript"
}
```

## 🎯 核心功能

### 文章管理
- ✅ 创建新文章（支持分类和标签）
- ✅ 编辑现有文章
- ✅ 查看文章详情
- ✅ 删除文章（需要认证）

### 搜索和筛选
- ✅ 按标题搜索
- ✅ 按分类筛选
- ✅ 按标签筛选
- ✅ 组合筛选条件

### 分页浏览
- ✅ 高效的分页查询
- ✅ 可配置每页数量
- ✅ 友好的分页导航

### 安全特性
- ✅ API密钥认证
- ✅ 输入验证和清理
- ✅ SQL注入防护
- ✅ XSS防护

### SEO优化
- ✅ 动态SEO元数据
- ✅ Open Graph支持
- ✅ Twitter Card支持
- ✅ 结构化数据
- ✅ 规范的HTML结构

## 🔧 自定义配置

### 样式定制
修改 `styles/globals.css` 来自定义外观：

```css
:root {
  --primary-color: #6366f1;    /* 主色调 */
  --primary-hover: #4f46e5;    /* 悬停色 */
  --text-primary: #1e293b;     /* 主要文字色 */
  --border-color: #e2e8f0;     /* 边框色 */
}
```

### 数据库配置
修改 `wrangler.toml` 配置数据库：

```toml
[[ d1_databases ]]
binding = "DB"
database_name = "your-database-name"
database_id = "your-database-id"

[vars]
API_KEY = "your-super-secret-api-key-here"
```

## 📈 性能优化

### 前端优化
- 代码分割和懒加载
- 图片优化和压缩
- CSS和JavaScript压缩
- 缓存策略优化

### 后端优化
- 数据库索引优化
- 查询优化
- 缓存机制
- CDN加速

### 数据库优化
- 高效索引设计
- 查询优化
- 数据完整性约束
- 统计视图

## 🤝 贡献指南

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 🙋‍♀️ 支持

如果您在使用过程中遇到问题，请：

1. 查看 [Issues](../../issues) 页面
2. 创建新的 Issue 描述您的问题
3. 提供详细的错误信息和复现步骤

## 🎉 致谢

感谢所有为这个项目做出贡献的开发者！

---

**知识库系统** - 让知识管理更简单、更优雅！ 🚀