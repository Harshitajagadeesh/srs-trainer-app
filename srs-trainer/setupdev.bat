@echo off
echo ============================================
echo  SRS Trainer - Development Environment Setup
echo ============================================

echo.
echo [1/5] Creating Python virtual environment...
python -m venv env
if errorlevel 1 (
    echo ERROR: Failed to create virtual environment. Is Python installed?
    exit /b 1
)

echo.
echo [2/5] Installing Python dependencies...
call env\Scripts\activate
pip install -r backend\requirements.txt
if errorlevel 1 (
    echo ERROR: pip install failed.
    exit /b 1
)

echo.
echo [3/5] Running Alembic database migrations...
cd backend
alembic upgrade head
if errorlevel 1 (
    echo ERROR: Alembic migration failed.
    cd ..
    exit /b 1
)
cd ..

echo.
echo [4/5] Installing frontend dependencies...
cd frontend
npm install
if errorlevel 1 (
    echo ERROR: npm install failed. Is Node.js installed?
    cd ..
    exit /b 1
)
cd ..

echo.
echo [5/5] (Optional) Installing OpenAPI Generator CLI for SDK generation...
where npm >nul 2>nul && npm list -g @openapitools/openapi-generator-cli >nul 2>nul || (
    echo Installing @openapitools/openapi-generator-cli globally...
    npm install -g @openapitools/openapi-generator-cli
)

echo.
echo ============================================
echo  Setup complete!
echo  Run runapplication.bat to start the app.
echo ============================================
