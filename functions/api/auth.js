// functions/api/auth.js

// A simple hashing function (you might want to use a more robust one in production)
async function sha256(message) {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const { username, password } = await request.json();

  if (!username || !password) {
    return new Response(JSON.stringify({ success: false, message: '请输入用户名和密码' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const hashedPassword = await sha256(password);
    const { results } = await env.DB.prepare(
      'SELECT * FROM admins WHERE username = ? AND password = ?'
    )
      .bind(username, hashedPassword)
      .all();

    if (results.length > 0) {
      // In a real app, you'd generate a JWT here.
      // For simplicity, we'll just return a success message.
      return new Response(JSON.stringify({ success: true, message: '登录成功' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    } else {
      return new Response(JSON.stringify({ success: false, message: '用户名或密码错误' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  } catch (error) {
    return new Response(JSON.stringify({ success: false, message: '服务器错误', error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}