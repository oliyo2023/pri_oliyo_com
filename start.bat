@echo off
echo 🚀 启动知识库系统开发环境
echo ================================
echo.

echo 📦 检查依赖...
if not exist "node_modules" (
    echo 安装项目依赖...
    npm install
    if errorlevel 1 (
        echo ❌ 依赖安装失败
        pause
        exit /b 1
    )
)

echo 🔧 检查配置文件...
if not exist "wrangler.toml" (
    echo ❌ 错误：缺少 wrangler.toml 配置文件
    pause
    exit /b 1
)

echo 🗄️ 初始化数据库...
echo 请手动执行以下命令来初始化数据库：
echo wrangler d1 execute article-management-db --file=database/schema.sql
echo.

echo 🌐 启动开发服务器...
echo 前端开发服务器：http://localhost:3000
echo API 开发服务器：http://localhost:8788
echo.
echo 📝 开发命令：
echo   npm run dev              # 启动前端开发服务器
echo   wrangler pages dev       # 启动 Pages Functions 开发服务器
echo   .\test-api.ps1           # 测试 API 功能
echo.

echo ✅ 开发环境设置完成！
echo 请分别启动前端和后端开发服务器：
echo.
echo 终端1: npm run dev
echo 终端2: wrangler pages dev
echo.
echo 按任意键继续...
pause >nul