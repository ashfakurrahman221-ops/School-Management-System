@echo off
echo ===================================================
echo   Starting Bangladesh School Management System ERP
echo ===================================================
echo.

echo Starting Backend Django Server on http://127.0.0.1:8000 ...
start "School ERP - Backend" cmd /k "cd /d "%~dp0backend" && python manage.py runserver 127.0.0.1:8000"

timeout /t 3 /nobreak >nul

echo Starting Frontend Next.js Server on http://localhost:3000 ...
start "School ERP - Frontend" cmd /k "cd /d "%~dp0frontend" && npm.cmd run dev"

echo.
echo ===================================================
echo   Servers are launching!
echo   - Frontend: http://localhost:3000
echo   - Backend API: http://127.0.0.1:8000/api/v1/
echo   - Swagger Docs: http://127.0.0.1:8000/api/v1/docs/
echo ===================================================
pause
