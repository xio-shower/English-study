@echo off
chcp 65001 >nul
echo 正在启动单词本本地服务（支持 DeepSeek AI 无跨域直连）...
start "" "http://127.0.0.1:48321/"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1"
pause
