@echo off
echo ============================================
echo  SRS Trainer - Starting Application
echo ============================================

echo.
echo [1/2] Starting FastAPI backend on http://localhost:8000 ...
call env\Scripts\activate
start "SRS Backend" cmd /k "cd backend && uvicorn main:app --reload --host 0.0.0.0 --port 8000"

echo Waiting for backend to start...
timeout /t 3 /nobreak >nul

echo.
echo [2/2] Starting React frontend on http://localhost:3000 ...
start "SRS Frontend" cmd /k "cd frontend && npm start"

echo.
echo ============================================
echo  Both services are starting in new windows.
echo  Backend:  http://localhost:8000
echo  Swagger:  http://localhost:8000/docs
echo  Frontend: http://localhost:3000
echo ============================================
