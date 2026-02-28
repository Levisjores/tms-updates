@echo off
cd /d "D:\Project\TMS\Front"
if %errorlevel% neq 0 (
    echo Erreur: Impossible d'acceder au dossier
    pause
    exit /b 1
)
npm run dev