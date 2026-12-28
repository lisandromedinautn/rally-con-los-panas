@echo off
title Rally Revancha - servidor
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Falta Node.js. Instalalo desde https://nodejs.org y volve a abrir este archivo.
  pause
  exit /b 1
)
if not exist node_modules\three\build\three.module.js call npm install --omit=dev
if not exist node_modules\ws\package.json call npm install --omit=dev
start "" /b cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:3000"
node server.js
pause
