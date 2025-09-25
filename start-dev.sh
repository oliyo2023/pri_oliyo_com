#!/bin/bash

echo "🚀 启动知识库系统开发环境"
echo "================================"

# 检查 Node.js
if ! command -v node &> /dev/null; then
    echo "❌ 错误：未安装 Node.js"
    echo "请先安装 Node.js 18+ 版本"
    exit 1
fi

# 检查 wrangler
if ! command -v wrangler &> /dev/null; then
    echo "⚠️  警告：未安装 wrangler CLI"
    echo "建议安装：npm install -g wrangler"
fi

echo "📦 安装项目依赖..."
npm install

echo "🔧 检查配置文件..."
if [ ! -f "wrangler.toml" ]; then
    echo "❌ 错误：缺少 wrangler.toml 配置文件"
    exit 1
fi

echo "🗄️  初始化数据库..."
echo "请手动执行以下命令来初始化数据库："
echo "wrangler d1 execute article-management-db --file=database/schema.sql"

echo "🌐 启动开发服务器..."
echo "前端开发服务器：http://localhost:3000"
echo "API 开发服务器：http://localhost:8788"
echo ""
echo "📝 开发命令："
echo "  npm run dev          # 启动前端开发服务器"
echo "  wrangler dev         # 启动 API 开发服务器"
echo "  wrangler dev --local # 启动本地 API 服务器"
echo ""

echo "✅ 开发环境设置完成！"
echo "请分别启动前端和后端开发服务器："
echo "1. 终端1: npm run dev"
echo "2. 终端2: wrangler dev"