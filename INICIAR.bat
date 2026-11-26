@echo off
cd /d %~dp0
echo CINEVERSE - iniciando backend + frontend...
echo Nao feche esta janela. Depois abra http://localhost:5173 no navegador.
set USE_MEMORY_DB=true
set JWT_SECRET=cineverse-segredo-local
echo Gerando o Prisma Client...
call npm run db:generate --workspace=backend
echo Iniciando o projeto...
call npm run dev
pause
