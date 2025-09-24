export async function onRequest(context) {
  const { request, env, params } = context;
  const { slug } = params;

  if (!slug) {
    return new Response(JSON.stringify({
      error: 'Bad Request',
      message: '缺少文章标识符'
    }), {
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      },
      status: 400
    });
  }

  // 验证slug格式
  const slugPattern = /^[a-zA-Z0-9_-]+$/;
  if (!slugPattern.test(slug)) {
    return new Response(JSON.stringify({
      error: 'Invalid slug format',
      message: '无效的文章标识符格式'
    }), {
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      },
      status: 400
    });
  }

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

  // GET - 获取特定文章
  if (request.method === 'GET') {
    try {
      const article = await env.DB.prepare(
        'SELECT * FROM articles WHERE slug = ?'
      ).bind(slug).first();

      if (article) {
        // 处理标签数据
        const processedArticle = {
          ...article,
          tags: article.tags ? article.tags.split(',').map(tag => tag.trim()) : []
        };

        return new Response(JSON.stringify(processedArticle), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      } else {
        return new Response(JSON.stringify({
          error: 'Article not found',
          message: '文章未找到'
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 404
        });
      }
    } catch (e) {
      console.error('Error fetching article:', e);
      return new Response(JSON.stringify({
        error: 'Internal server error',
        message: '服务器内部错误，请稍后重试'
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500
      });
    }
  }

  // PUT - 更新文章
  if (request.method === 'PUT') {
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
      const { title, content, category, tags } = data;

      // 验证至少有一个更新字段
      if (!title && !content && category === undefined && tags === undefined) {
        return new Response(JSON.stringify({
          error: 'No fields to update',
          message: '至少需要提供一个要更新的字段'
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400
        });
      }

      // 验证字段长度
      if (title && title.length > 200) {
        return new Response(JSON.stringify({
          error: 'Title too long',
          message: '标题长度不能超过200个字符'
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400
        });
      }

      if (content && content.length > 50000) {
        return new Response(JSON.stringify({
          error: 'Content too long',
          message: '内容长度不能超过50000个字符'
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400
        });
      }

      // 清理和验证分类
      const cleanCategory = category ? category.trim().substring(0, 50) : undefined;

      // 清理和验证标签
      let cleanTags = undefined;
      if (tags !== undefined) {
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

      // 更新文章
      let query = 'UPDATE articles SET ';
      const bindings = [];
      const setters = [];

      if (title) {
        setters.push('title = ?');
        bindings.push(title.trim());
      }

      if (content) {
        setters.push('content = ?');
        bindings.push(content.trim());
      }

      if (cleanCategory !== undefined) {
        setters.push('category = ?');
        bindings.push(cleanCategory);
      }

      if (cleanTags !== undefined) {
        setters.push('tags = ?');
        bindings.push(cleanTags);
      }

      setters.push('updated_at = CURRENT_TIMESTAMP');
      query += setters.join(', ') + ' WHERE slug = ?';
      bindings.push(slug);

      const result = await env.DB.prepare(query).bind(...bindings).run();

      if (result.meta.changes === 0) {
        return new Response(JSON.stringify({
          error: 'Article not found',
          message: '文章未找到或没有需要更新的内容'
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 404
        });
      }

      return new Response(JSON.stringify({
        message: 'Article updated successfully',
        success: true
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    } catch (e) {
      console.error('Error updating article:', e);
      return new Response(JSON.stringify({
        error: 'Internal server error',
        message: '服务器内部错误，请稍后重试'
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500
      });
    }
  }

  // DELETE - 删除文章
  if (request.method === 'DELETE') {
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
      const result = await env.DB.prepare(
        'DELETE FROM articles WHERE slug = ?'
      ).bind(slug).run();

      if (result.meta.changes === 0) {
        return new Response(JSON.stringify({
          error: 'Article not found',
          message: '文章未找到'
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 404
        });
      }

      return new Response(JSON.stringify({
        message: 'Article deleted successfully',
        success: true
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    } catch (e) {
      console.error('Error deleting article:', e);
      return new Response(JSON.stringify({
        error: 'Internal server error',
        message: '服务器内部错误，请稍后重试'
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500
      });
    }
  }

  // 不支持的方法
  return new Response(JSON.stringify({
    error: 'Method not allowed',
    message: '不支持的请求方法'
  }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    status: 405
  });
}