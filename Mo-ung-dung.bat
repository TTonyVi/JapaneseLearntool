@echo off
chcp 65001 >nul
title Luyen tu vung JLPT N2
cd /d "%~dp0"
if not exist node_modules (
  echo Lan dau chay: dang cai thu vien, vui long cho...
  call npm install
)
node scripts\start.mjs
echo.
echo Ung dung da dung. Nhan phim bat ky de dong cua so.
pause >nul
