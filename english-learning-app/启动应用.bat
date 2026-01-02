@echo off
title EduExplorer - 启动程序
color 0B
echo ===================================================
echo.
echo    EduExplorer: Mission Youtube 正在开启...
echo.
echo ===================================================
echo.
echo [1/2] 正在定位目录...
cd /d "d:\Youtube ENG\english-learning-app"

echo [2/2] 正在准备启动浏览器并运行服务...
echo.
echo -- 服务器启动后，如果浏览器未自动打开，请手动访问:
echo    http://localhost:5173
echo.

:: 稍等 2 秒后尝试打开浏览器 (给 Vite 一点启动时间，虽然它很快)
start http://localhost:5173

:: 运行开发服务器
npm run dev

pause
