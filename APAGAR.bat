@echo off
title Rally Revancha
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0lanzar.ps1" -Apagar
