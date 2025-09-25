export async function onRequest(context) {
  const { request, env } = context;

  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };

  // 处理OPTIONS预检请求
  if (request.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  // 认证检查函数
  const isAuthenticated = (request) => {
    const auth = request.headers.get('Authorization');
    return auth === `Bearer ${env.API_KEY}`;
  };

  // GET - 获取文章列表（分页/筛选）
  if (request.method === 'GET') {
    try {
      const url = new URL(request.url);
      const category = url.searchParams.get('category');
      const tag = url.searchParams.get('tag');
      const page = parseInt(url.searchParams.get('page')) || 1;
      const limit = parseInt(url.searchParams.get('limit')) || 10;

      // 验证分页参数
      if (page < 1) {
        return new Response(JSON.stringify({
          error: 'Invalid page number',
          message: '页码必须大于0'
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400
        });
      }

      if (limit < 1 || limit > 50) {
        return new Response(JSON.stringify({
          error: 'Invalid limit',
          message: '每页数量必须在1-50之间'
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400
        });
      }

      let query = 'SELECT id, slug, title, category, tags, created_at, updated_at FROM articles';
      const conditions = [];
      const bindings = [];

      // 验证分类参数
      if (category) {
        if (category.length > 50) {
          return new Response(JSON.stringify({
            error: 'Category too long',
            message: '分类名称长度不能超过50个字符'
          }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 400
          });
        }
        conditions.push('category = ?');
        bindings.push(category.trim());
      }

      // 验证标签参数
      if (tag) {
        if (tag.length > 30) {
          return new Response(JSON.stringify({
            error: 'Tag too long',
            message: '标签长度不能超过30个字符'
          }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 400
          });
        }
        conditions.push('tags LIKE ?');
        bindings.push(`%${tag.trim()}%`);
      }

      if (conditions.length > 0) {
        query += ' WHERE ' + conditions.join(' AND ');
      }

      query += ' ORDER BY created_at DESC';

      // 获取总数
      let countQuery = 'SELECT COUNT(*) as total FROM articles';
      if (conditions.length > 0) {
        countQuery += ' WHERE ' + conditions.join(' AND ');
      }

      const { results: countResults } = await env.DB.prepare(countQuery).bind(...bindings).all();
      const total = countResults[0].total;
      const totalPages = Math.ceil(total / limit);
      const offset = (page - 1) * limit;

      // 添加分页
      query += ' LIMIT ? OFFSET ?';
      bindings.push(limit, offset);

      const { results } = await env.DB.prepare(query).bind(...bindings).all();

      // 处理标签数据
      const processedResults = results.map(article => ({
        ...article,
        tags: article.tags ? article.tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0) : []
      }));

      return new Response(JSON.stringify({
        articles: processedResults,
        pagination: {
          currentPage: page,
          totalPages,
          totalItems: total,
          itemsPerPage: limit,
          hasNext: page < totalPages,
          hasPrev: page > 1
        }
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    } catch (e) {
      console.error('Error fetching articles:', e);
      return new Response(JSON.stringify({
        error: 'Internal server error',
        message: '服务器内部错误，请稍后重试'
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500
      });
    }
  }

  // POST - 创建新文章
  if (request.method === 'POST') {
    // 检查认证
    if (!isAuthenticated(request)) {
      return new Response(JSON.stringify({
        error: 'Unauthorized',
        message: '无效的API密钥'
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 401
      });
    }

    try {
      const data = await request.json();
      const { title, content, slug, category, tags } = data;

      // 验证必需字段
      if (!title || !content || !slug) {
        return new Response(JSON.stringify({
          error: 'Missing required fields',
          message: '标题、内容和标识符都是必需的'
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400
        });
      }

      // 验证字段长度
      if (title.length > 200) {
        return new Response(JSON.stringify({
          error: 'Title too long',
          message: '标题长度不能超过200个字符'
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400
        });
      }

      if (content.length > 50000) {
        return new Response(JSON.stringify({
          error: 'Content too long',
          message: '内容长度不能超过50000个字符'
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400
        });
      }

      if (slug.length > 100) {
        return new Response(JSON.stringify({
          error: 'Slug too long',
          message: '标识符长度不能超过100个字符'
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400
        });
      }

      // 验证slug格式
      const slugPattern = /^[a-zA-Z0-9_-]+$/;
      if (!slugPattern.test(slug)) {
        return new Response(JSON.stringify({
          error: 'Invalid slug format',
          message: '无效的文章标识符格式，只能包含字母、数字、下划线和连字符'
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400
        });
      }

      // 检查slug是否已存在
      const existingArticle = await env.DB.prepare(
        'SELECT id FROM articles WHERE slug = ?'
      ).bind(slug).first();

      if (existingArticle) {
        return new Response(JSON.stringify({
          error: 'Slug already exists',
          message: '该标识符已存在，请使用不同的标识符'
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 409
        });
      }

      // 清理和验证分类
      const cleanCategory = category ? category.trim().substring(0, 50) : null;

      // 清理和验证标签
      let cleanTags = null;
      if (tags) {
        if (typeof tags === 'string') {
          cleanTags = tags
            .split(',')
            .map(tag => tag.trim())
            .filter(tag => tag.length > 0 && tag.length <= 30)
            .slice(0, 10) // 最多10个标签
            .join(',');
        } else if (Array.isArray(tags)) {
          cleanTags = tags
            .filter(tag => tag && tag.length > 0 && tag.length <= 30)
            .slice(0, 10)
            .join(',');
        }
      }

      // 插入新文章
      const result = await env.DB.prepare(
        'INSERT INTO articles (slug, title, content, category, tags, created_at, updated_at) VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)'
      ).bind(
        slug.trim(),
        title.trim(),
        content.trim(),
        cleanCategory,
        cleanTags
      ).run();

      return new Response(JSON.stringify({
        message: 'Article created successfully',
        success: true,
        articleId: result.meta.last_row_id
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });

    } catch (e) {
      console.error('Error creating article:', e);
      return new Response(JSON.stringify({
        error: 'Internal server error',
        message: '服务器内部错误，请稍后重试'
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500
      });
    }
  }

  // 其他方法返回错误
  return new Response(JSON.stringify({
    error: 'Method not allowed',
    message: '只支持GET获取文章列表或POST创建文章'
  }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    status: 405
  });
}