export async function onRequest(context) {
  const { request, env, params } = context;
  const { slug } = params;

  if (!slug) {
    return new Response(JSON.stringify({ error: 'Slug is required' }), {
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
        return new Response(JSON.stringify(article), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      } else {
        return new Response(JSON.stringify({ error: 'Article not found' }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 404
        });
      }
    } catch (e) {
      return new Response(JSON.stringify({ error: 'Failed to fetch article' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500
      });
    }
  }

  // PUT - 更新文章
  if (request.method === 'PUT') {
    // 检查认证
    if (!isAuthenticated(request)) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 401
      });
    }

    try {
      const data = await request.json();
      const { title, content } = data;

      // 验证至少有一个更新字段
      if (!title && !content) {
        return new Response(JSON.stringify({ error: 'At least one field (title or content) is required' }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400
        });
      }

      // 更新文章
      let query = 'UPDATE articles SET ';
      const bindings = [];
      const setters = [];

      if (title) {
        setters.push('title = ?');
        bindings.push(title);
      }

      if (content) {
        setters.push('content = ?');
        bindings.push(content);
      }

      setters.push('updated_at = CURRENT_TIMESTAMP');
      query += setters.join(', ') + ' WHERE slug = ?';
      bindings.push(slug);

      const result = await env.DB.prepare(query).bind(...bindings).run();

      if (result.meta.changes === 0) {
        return new Response(JSON.stringify({ error: 'Article not found or no changes made' }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 404
        });
      }

      return new Response(JSON.stringify({ message: 'Article updated successfully' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    } catch (e) {
      return new Response(JSON.stringify({ error: 'Failed to update article: ' + e.message }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500
      });
    }
  }

  // DELETE - 删除文章
  if (request.method === 'DELETE') {
    // 检查认证
    if (!isAuthenticated(request)) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 401
      });
    }

    try {
      const result = await env.DB.prepare(
        'DELETE FROM articles WHERE slug = ?'
      ).bind(slug).run();

      if (result.meta.changes === 0) {
        return new Response(JSON.stringify({ error: 'Article not found' }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 404
        });
      }

      return new Response(JSON.stringify({ message: 'Article deleted successfully' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    } catch (e) {
      return new Response(JSON.stringify({ error: 'Failed to delete article: ' + e.message }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500
      });
    }
  }

  // 不支持的方法
  return new Response(JSON.stringify({ error: 'Method not allowed' }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    status: 405
  });
}