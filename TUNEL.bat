@echo off
title Rally Revancha - tunel
set "CF=cloudflared"
where cloudflared >nul 2>nul
if errorlevel 1 set "CF=%ProgramFiles(x86)%\cloudflared\cloudflared.exe"
if not "%CF%"=="cloudflared" if not exist "%CF%" (
  echo Falta cloudflared. Instalalo con este comando y volve a abrir este archivo:
  echo.
  echo    winget install --id Cloudflare.cloudflared
  echo.
  pause
  exit /b 1
)
echo Primero tiene que estar abierto JUGAR.bat.
echo Pasales a tus amigos la direccion https que termina en trycloudflare.com
echo Mientras esta ventana siga abierta, cualquiera con el link puede entrar.
echo.
"%CF%" tunnel --url http://127.0.0.1:3000
pause
