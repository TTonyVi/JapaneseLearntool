@echo off
chcp 65001 >nul
title Dung ung dung JLPT N2
rem Dung trinh giam sat API truoc (neu khong no se tu bat lai API), roi dung API va giao dien.
powershell -NoProfile -Command "Get-CimInstance Win32_Process | Where-Object { $_.Name -eq 'node.exe' -and $_.CommandLine -match 'run-api' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }; foreach($p in 5173,8787){Get-NetTCPConnection -LocalPort $p -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }}"
echo Da dung ung dung.
ping -n 3 127.0.0.1 >nul
