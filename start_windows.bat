@echo off
cd /d "%~dp0"
title QuangTMStudio v15.0 - AI Video & Dubbing Portal (Port 8090)
echo ===============================================================
echo   QUANGTMSTUDIO v15.0 - AI VIDEO & DUBBING STUDIO
echo   Dia chi truy cap: http://127.0.0.1:8090
echo ===============================================================
if not exist ".deps_v14_ok" (
    echo [Lan dau] Dang cai dat thu vien can thiet...
    py -m pip install -q -r requirements.txt
    echo ok > .deps_v14_ok
)
start "" http://127.0.0.1:8090
py -m uvicorn app:app --port 8090 --reload
pause
