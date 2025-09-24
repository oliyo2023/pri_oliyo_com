export async function onRequestPost(context) {
  const { request, env } = context;

  // 认证检查函数
  const isAuthenticated = (request) => {
    const auth = request.headers.get('Authorization');
    return auth === `Bearer ${env.API_KEY}`;
  };

  // 检查认证
  if (!isAuthenticated(request)) {
    return new Response(JSON.stringify({
      error: 'Unauthorized',
      message: '无效的API密钥'
    }), {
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
    const { slug, title, content, category = '', tags = '' } = data;

    // 验证必需字段
    if (!slug || !title || !content) {
      return new Response(JSON.stringify({
        error: 'Missing required fields',
        message: '缺少必需字段：slug、title、content'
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

    // 验证字段长度
    if (title.length > 200) {
      return new Response(JSON.stringify({
        error: 'Title too long',
        message: '标题长度不能超过200个字符'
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

    if (slug.length > 100) {
      return new Response(JSON.stringify({
        error: 'Slug too long',
        message: '标识符长度不能超过100个字符'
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

    if (content.length > 50000) {
      return new Response(JSON.stringify({
        error: 'Content too long',
        message: '内容长度不能超过50000个字符'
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

    // 验证slug格式（只允许字母、数字、连字符、下划线）
    const slugPattern = /^[a-zA-Z0-9_-]+$/;
    if (!slugPattern.test(slug)) {
      return new Response(JSON.stringify({
        error: 'Invalid slug format',
        message: '标识符只能包含字母、数字、连字符和下划线'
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

    // 清理和验证分类
    const cleanCategory = category.trim().substring(0, 50);

    // 清理和验证标签
    const cleanTags = tags
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0 && tag.length <= 30)
      .slice(0, 10) // 最多10个标签
      .join(',');

    // 检查slug是否已存在
    const existingArticle = await env.DB.prepare(
      'SELECT id FROM articles WHERE slug = ?'
    ).bind(slug).first();

    if (existingArticle) {
      return new Response(JSON.stringify({
        error: 'Slug already exists',
        message: '该标识符已存在，请使用其他标识符'
      }), {
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        },
        status: 409
      });
    }

    // 插入新文章
    await env.DB.prepare(
      'INSERT INTO articles (slug, title, content, category, tags) VALUES (?, ?, ?, ?, ?)'
    ).bind(slug, title.trim(), content.trim(), cleanCategory, cleanTags).run();

    return new Response(JSON.stringify({
      message: 'Article created successfully',
      success: true
    }), {
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      },
      status: 201
    });
  } catch (e) {
    console.error('Error creating article:', e);
    return new Response(JSON.stringify({
      error: 'Internal server error',
      message: '服务器内部错误，请稍后重试'
    }), {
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