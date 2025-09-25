export async function onRequest(context) {
  const { env } = context;

  try {
    // 测试数据库连接
    const { results } = await env.DB.prepare(
      'SELECT name FROM sqlite_master WHERE type="table" AND name="articles"'
    ).all();

    if (results.length === 0) {
      // 表不存在，创建表
      await env.DB.prepare(`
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
        )
      `).run();

      // 创建索引
      await env.DB.prepare('CREATE INDEX idx_articles_created_at ON articles(created_at DESC)').run();

      return new Response(JSON.stringify({
        message: '数据库初始化成功',
        tables: ['articles'],
        status: 'initialized'
      }), {
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        }
      });
    }

    return new Response(JSON.stringify({
      message: '数据库连接正常',
      tables: results.map(r => r.name),
      status: 'connected'
    }), {
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      }
    });

  } catch (error) {
    console.error('Database test error:', error);
    return new Response(JSON.stringify({
      error: 'Database connection failed',
      message: error.message,
      status: 'error'
    }), {
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      status: 500
    });
  }
}