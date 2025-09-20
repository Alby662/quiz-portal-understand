@echo off
echo Starting Quiz Portal Application...
echo.

REM Check if MongoDB is installed
where mongod >nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo MongoDB is not installed or not in PATH
    echo Please install MongoDB from: https://www.mongodb.com/try/download/community
    echo.
    echo Alternative: You can use MongoDB Atlas cloud database
    pause
    exit /b 1
)

echo MongoDB found, checking if service is running...
net start | findstr /i "MongoDB" >nul
if %ERRORLEVEL% neq 0 (
    echo Starting MongoDB service...
    net start MongoDB 2>nul
    if %ERRORLEVEL% neq 0 (
        echo Failed to start MongoDB service automatically
        echo Please start MongoDB manually:
        echo   1. Run "mongod" in a separate terminal, or
        echo   2. Start MongoDB service from Services panel
        pause
        exit /b 1
    )
)

echo MongoDB is running!
echo.

echo Installing frontend dependencies...
call npm install --silent

echo Installing backend dependencies...
cd backend
call npm install --silent
cd ..

echo.
echo Starting backend server...
start "Backend Server" cmd /k "cd backend && npm run dev"

echo Waiting for backend to start...
timeout /t 5 /nobreak

echo Starting frontend server...
start "Frontend Server" cmd /k "npm run dev"

echo.
echo ======================================
echo Quiz Portal is starting up!
echo ======================================
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:5173
echo ======================================
echo.
echo Demo Login Credentials:
echo Teacher:    teacher@test.com (any password)
echo Candidate:  candidate@test.com (any password)
echo Teacher Registration Code: teacher001
echo ======================================

pause