export async function onRequestPost(context) {
  const { request, env } = context;

  // 认证检查函数
  const isAuthenticated = (request) => {
    const auth = request.headers.get('Authorization');
    return auth === `Bearer ${env.API_KEY}`;
  };

  // 检查认证
  if (!isAuthenticated(request)) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      },
      status: 401
    });
  }

  try {
    const data = await request.json();
    const { slug, title, content } = data;

    // 验证必需字段
    if (!slug || !title || !content) {
      return new Response(JSON.stringify({ error: 'Missing required fields: slug, title, content' }), {
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        },
        status: 400
      });
    }

    // 插入新文章
    await env.DB.prepare(
      'INSERT INTO articles (slug, title, content) VALUES (?, ?, ?)'
    ).bind(slug, title, content).run();

    return new Response(JSON.stringify({ message: 'Article created successfully' }), {
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      },
      status: 201
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: 'Failed to create article: ' + e.message }), {
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      },
      status: 500
    });
  }
}

export async function onRequestOptions() {
  return new Response(null, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    }
  });
}