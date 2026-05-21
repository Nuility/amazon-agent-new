@echo off
setlocal

cd /d "%~dp0"

if "%HOST%"=="" set "HOST=127.0.0.1"
if "%PORT%"=="" set "PORT=4188"
set "APP_URL=http://%HOST%:%PORT%"

where python >nul 2>nul
if not errorlevel 1 (
  set "PYTHON_CMD=python"
) else (
  where py >nul 2>nul
  if not errorlevel 1 (
    set "PYTHON_CMD=py"
  ) else (
    echo Python was not found. Please install Python 3 or add it to PATH.
    pause
    exit /b 1
  )
)

set "HAS_MINIMAX_KEY=0"
if defined MINIMAX_API_KEY set "HAS_MINIMAX_KEY=1"
if "%HAS_MINIMAX_KEY%"=="0" if exist ".env" (
  findstr /R /C:"^MINIMAX_API_KEY=." ".env" >nul 2>nul
  if not errorlevel 1 set "HAS_MINIMAX_KEY=1"
)
if "%HAS_MINIMAX_KEY%"=="0" (
  echo MINIMAX_API_KEY is not configured. Starting in local-agent fallback mode.
)

powershell -NoProfile -ExecutionPolicy Bypass -Command "try { Invoke-RestMethod -Uri '%APP_URL%/api/status' -TimeoutSec 1 | Out-Null; exit 0 } catch { exit 1 }" >nul 2>nul
if not errorlevel 1 (
  echo Amazon Ads Copilot is already running at %APP_URL%
) else (
  echo Starting Amazon Ads Copilot at %APP_URL%
  start "Amazon Ads Copilot Server" /D "%~dp0" %PYTHON_CMD% -u server.py
  timeout /t 2 /nobreak >nul
)

if "%NO_OPEN%"=="1" (
  echo Browser auto-open skipped. Visit %APP_URL%
) else (
  start "" "%APP_URL%"
  echo Opened %APP_URL%
)
pause
