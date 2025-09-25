/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: ['localhost', '127.0.0.1', 'images.unsplash.com', 'source.unsplash.com'],
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://127.0.0.1:8788/api/:path*',
      },
    ];
  },
  output: 'export', // 添加此行以支持静态导出
};

module.exports = nextConfig;