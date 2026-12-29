@echo off
title The Curious Little Adventure
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo O Node.js nao esta instalado. Baixe a versao LTS em https://nodejs.org e tente de novo.
  pause
  exit /b 1
)
if not exist "node_modules\vite" (
  echo Instalando pela primeira vez, aguarde...
  call npm install
  if errorlevel 1 (
    echo A instalacao falhou. Veja a mensagem acima.
    pause
    exit /b 1
  )
)
rem Se o jogo ja estiver rodando em outra janela, so abre o navegador.
for %%P in (5173 5174 5175 5176) do (
  curl.exe -s -m 3 http://localhost:%%P/ 2>nul | findstr /c:"The Curious Little Adventure" >nul && (
    echo O jogo ja esta rodando. Abrindo no navegador...
    start "" http://localhost:%%P/
    exit /b 0
  )
)
echo Abrindo o jogo no navegador. Deixe esta janela aberta enquanto joga.
call npm run dev -- --open
pause
