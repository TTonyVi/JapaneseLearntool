@echo off
chcp 65001 >nul
title Dung ung dung JLPT N2
powershell -NoProfile -Command "foreach($p in 5173,8787){Get-NetTCPConnection -LocalPort $p -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }}"
echo Da dung ung dung.
ping -n 3 127.0.0.1 >nul
