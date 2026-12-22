@echo off
chcp 65001 >nul
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
    echo [错误] 未找到 Node.js，请先安装 Node.js LTS
    echo 下载地址: https://nodejs.org/
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo [初始化] 首次运行，安装依赖...
    call npm install
    if errorlevel 1 (
        echo [错误] 依赖安装失败
        pause
        exit /b 1
    )
)

if not exist "dist" (
    echo [构建] 生成前端发布版...
    call npm run build
    if errorlevel 1 (
        echo [错误] 构建失败
        pause
        exit /b 1
    )
)

echo.
echo ========================================
echo   工作管理网站已启动
echo   本机访问:   http://localhost:3001
echo   局域网访问: 见上方显示的 IP 地址
echo   同一 WiFi/局域网的手机、平板均可访问
echo   按 Ctrl+C 停止服务
echo ========================================
echo.

node server/index.js
