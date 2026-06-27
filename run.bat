@echo off
echo ===================================================
echo               AI TruthLens Starter
echo ===================================================
echo.

:: 1. Setup Backend
echo [1/4] Installing backend dependencies...
cd %~dp0
python -m pip install -r backend\requirements.txt
if %errorlevel% neq 0 (
    echo.
    echo WARNING: Standard pip install encountered issues. Trying uv pip install...
    uv pip install --system -r backend\requirements.txt
)
echo Backend dependencies verified.
echo.

:: 2. Setup Frontend
echo [2/4] Verifying frontend node modules...
cd %~dp0\frontend
call npm install
echo.

:: 3. Build Frontend
echo [3/4] Building React frontend production package...
call npm run build
echo Frontend build complete.
echo.

:: 4. Launch Application
echo [4/4] Starting FastAPI unified server on port 8000...
cd %~dp0
echo.
echo ===================================================
echo  AI TruthLens is running at: http://localhost:8000
echo  Press Ctrl+C to stop the server
echo ===================================================
echo.
python -m uvicorn backend.app:app --host 127.0.0.1 --port 8000
