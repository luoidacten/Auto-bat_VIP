@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Auto Battle - choi voi ban
set PY=python
where python >nul 2>nul || set PY=py
%PY% server.py 8772 --mang --mo
if errorlevel 1 pause
