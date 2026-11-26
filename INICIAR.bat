@echo off
cd /d %~dp0
echo CINEVERSE - iniciando backend + frontend...
echo Nao feche esta janela. Depois abra http://localhost:5173 no navegador.
echo.
REM --- Verifica se o Node.js esta instalado ---
where node >nul 2>nul
if errorlevel 1 (
  echo ERRO: Node.js nao encontrado.
  echo Baixe a versao LTS em https://nodejs.org e instale antes de continuar.
  pause
  exit /b 1
)
REM --- Verifica a versao do Node (precisa ser 18 ou maior) ---
node -e "process.exit(Number(process.versions.node.split('.')[0]) >= 18 ? 0 : 1)"
if errorlevel 1 (
  echo ERRO: Node.js muito antigo. O projeto precisa do Node 18 ou maior.
  echo Baixe a versao LTS em https://nodejs.org e instale antes de continuar.
  pause
  exit /b 1
)
echo Node.js OK.
REM --- Instala as dependencias se a pasta node_modules nao existir ---
if not exist node_modules (
  echo node_modules nao encontrado. Instalando dependencias (pode demorar alguns minutos)...
  call npm install
  if errorlevel 1 (
    echo ERRO: npm install falhou. Veja a mensagem acima e tente de novo.
    pause
    exit /b 1
  )
)
set USE_MEMORY_DB=true
set JWT_SECRET=cineverse-segredo-local
echo Gerando o Prisma Client...
call npm run db:generate --workspace=backend
if errorlevel 1 (
  echo ERRO: nao foi possivel gerar o Prisma Client. Veja a mensagem acima.
  pause
  exit /b 1
)
echo Iniciando o projeto...
call npm run dev
pause
