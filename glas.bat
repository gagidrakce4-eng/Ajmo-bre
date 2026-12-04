@echo off
chcp 65001 >nul
title GLASOVNA STANICA
cd /d "%~dp0"
echo =====================================================
echo  GLASOVNA STANICA radi. Ostavi ovaj prozor otvoren.
echo  Kad Claude posalje novu skriptu, glas se pravi sam.
echo =====================================================
:loop
git pull -q --rebase
.venv\Scripts\python.exe tools\voice_gpu.py
git add episodes
git diff --cached --quiet || (git -c user.name="Glasovna stanica" -c user.email="stanica@localhost" commit -q -m "Glas generisan na GPU" && git push -q && echo Glas poslat na GitHub.)
timeout /t 20 /nobreak >nul
goto loop
