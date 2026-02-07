@echo off
echo Starting EmotionSense AI...

:: Start Backend in a new window
start "EmotionSense-Backend" cmd /k "cd backend && echo Installing dependencies... && pip install -r requirements.txt && echo Starting Server... && uvicorn app:app --reload --host 127.0.0.1 --port 8000"

:: Start Frontend in a new window
echo Starting Frontend...
cd frontend
start "EmotionSense-Frontend" cmd /k "npm run dev"

echo System Initialized. Look for the browser window!
pause
