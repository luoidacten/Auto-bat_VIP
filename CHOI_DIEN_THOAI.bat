@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Auto Battle - dien thoai
set PY=python
where python >nul 2>nul || set PY=py
%PY% server.py 8772 --mang
if errorlevel 1 pause
