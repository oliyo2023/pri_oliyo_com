# Article Management Pages

这是一个独立的 Cloudflare Pages 项目，使用 Pages Functions 实现文章管理的完整前后端应用。

## 功能特性

- 文章列表展示
- 文章详情查看
- 文章创建（需要认证）
- 响应式设计
- 使用 Pages Functions 提供 API 接口

## 项目结构

```
pages-project/
├── functions/          # Pages Functions API
│   └── api/
│       ├── articles.js      # 获取文章列表
│       ├── article.js       # 创建文章
│       └── article/
│           └── [slug].js    # 文章详情、更新、删除
├── pages/             # Next.js 页面
├── public/            # 静态资源
├── styles/            # 样式文件
├── wrangler.toml      # Cloudflare 配置
└── package.json       # 项目依赖
```

## 部署前准备

1. 在 Cloudflare Dashboard 中创建 D1 数据库
2. 更新 `wrangler.toml` 中的 `database_id`
3. 修改环境变量中的 API 密钥

## 本地开发

```bash
npm install
npm run dev
```

## 构建和部署

```bash
npm run build
```

然后在 Cloudflare Pages 中连接此仓库并部署。

## API 接口

Pages Functions 自动提供以下 API：

- `GET /api/articles` - 获取所有文章
- `GET /api/article/{slug}` - 获取特定文章
- `POST /api/article` - 创建文章（需要认证）
- `PUT /api/article/{slug}` - 更新文章（需要认证）
- `DELETE /api/article/{slug}` - 删除文章（需要认证）

## 认证

创建、更新、删除文章需要 API 密钥认证。

在前端代码中，API 密钥通过环境变量配置：
- `NEXT_PUBLIC_API_KEY` - 前端使用的 API 密钥