@echo off
cd /d "%~dp0"
title Czy moge to zjesc
where node >nul 2>nul
if errorlevel 1 (
  echo Brakuje programu Node.js.
  echo Pobierz wersje LTS z https://nodejs.org, zainstaluj ja i uruchom ten plik ponownie.
  start "" https://nodejs.org/en/download
  pause
  exit /b 1
)
if not exist node_modules (
  echo Pierwsze uruchomienie: pobieram biblioteki. To potrwa chwile.
  call npm install --no-fund --no-audit
  if errorlevel 1 goto blad
)
echo Strona otworzy sie w przegladarce. Nie zamykaj tego okna, dopoki jej uzywasz.
call npm run dev -- --otworz
:blad
echo.
echo Strona nie dziala. Jesli widzisz wyzej blad, skopiuj go i wyslij.
pause
