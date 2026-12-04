@echo off
cd /d "%~dp0"
echo Installation des dependances...
call npm install
echo Compilation du site...
call npm run build
start "Musee + MCP" cmd /k "set MCP_SECRET=demo&& npm start"
timeout /t 4 /nobreak >nul
start "" http://localhost:3000
