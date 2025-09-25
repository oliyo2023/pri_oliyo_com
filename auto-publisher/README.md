# 自动文章发布系统

这个系统包含一个用于发布文章的API接口和一个使用Go编写的自动发布程序，该程序通过调用DeepSeek API生成关于八字算命的文章，然后自动发布到网站。

## 系统组成部分

1. **API接口**: `POST /api/articles` - 用于创建新文章
2. **Go自动发布程序**: 调用DeepSeek API生成文章并发布到网站

## API接口

### 发布文章接口
- **端点**: `POST /api/articles`
- **认证**: 需要在请求头中包含 `Authorization: Bearer <API_KEY>`
- **请求体**:
```json
{
  "title": "文章标题",
  "content": "文章内容",
  "slug": "文章标识符",
  "category": "分类",
  "tags": "标签（逗号分隔）"
}
```

- **成功响应**:
```json
{
  "message": "Article created successfully",
  "success": true,
  "articleId": 123
}
```

## Go自动发布程序

### 安装依赖

```bash
cd auto-publisher
go mod tidy
```

### 使用方法

```bash
go run main.go -deepseek-key <DeepSeek_API_Key> -website-key <Website_API_Key> -website-url <Website_URL> -topic "八字算命" -count 5
```

### 参数说明

- `-deepseek-key`: DeepSeek API密钥（必需）
- `-website-key`: 网站API密钥（必需）
- `-website-url`: 网站URL（默认: http://localhost:3000）
- `-topic`: 文章主题（默认: 八字算命）
- `-count`: 要生成的文章数量（默认: 5）

### 示例

```bash
# 生成5篇关于八字算命的文章
go run main.go -deepseek-key sk-xxxxx -website-key api-xxxxx -website-url https://yoursite.com -topic "八字算命" -count 5

# 生成3篇关于风水的文章
go run main.go -deepseek-key sk-xxxxx -website-key api-xxxxx -topic "风水" -count 3
```

## 环境配置

为了使用这个系统，您需要：

1. **DeepSeek API密钥**: 从DeepSeek获取API密钥
2. **网站API密钥**: 用于认证发布请求的密钥
3. **数据库**: 系统使用SQLite数据库存储文章

## 数据库结构

系统使用以下数据库表结构：

```sql
CREATE TABLE articles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT,
  tags TEXT,
  status TEXT DEFAULT 'published',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## 注意事项

1. 请确保您的环境满足Go 1.21或更高版本的要求
2. 在生产环境中使用HTTPS以确保API密钥的安全
3. 限制API调用频率以避免超出DeepSeek API的使用限制
4. 定期备份数据库以防止数据丢失