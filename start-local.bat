@echo off
rem Double-click to open the site on this computer
cd /d "%~dp0"
where python >nul 2>nul && (start "" http://localhost:8123/ & python -m http.server 8123 & exit /b)
where npx >nul 2>nul && (start "" http://localhost:8123/ & npx --yes serve -l 8123 . & exit /b)
echo Install Python or Node.js, or use the VS Code "Live Server" extension.
pause
