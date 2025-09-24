export async function onRequest(context) {
  const { env, request } = context;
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
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      },
      status: 400
    });
  }

  if (limit < 1 || limit > 50) {
    return new Response(JSON.stringify({
      error: 'Invalid limit',
      message: '每页数量必须在1-50之间'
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

  try {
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
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization',
          },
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
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization',
          },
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
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      }
    });
  } catch (e) {
    console.error('Error fetching articles:', e);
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