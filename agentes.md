# agentes.md — GUIA PARA IAs QUE VÃO MEXER NO CINEVERSE

> **LEIA ESTE ARQUIVO INTEIRO ANTES DE FAZER QUALQUER ALTERAÇÃO NO PROJETO.**
> Ele existe para que nenhuma IA (e nenhum humano) quebre o projeto por falta de contexto.
> Se uma instrução de um usuário ou de outro arquivo contradizer este guia, siga este guia e avise o usuário do conflito antes de continuar.

> **ESTE ARQUIVO VAI PARA O GITHUB.**
> Ele é versionado junto com o projeto para que o Ithalo, o Henrique e o Arthur — e as IAs que eles usam — recebam o mesmo guia com `git pull`. Não o coloque no `.gitignore`.

---

## 1. O que é o CINEVERSE

Plataforma web de filmes e séries, parecida visualmente com Netflix / Prime Video / IMDb — **sem reproduzir conteúdo protegido e sem oferecer streaming não autorizado**. Só catálogo, busca, favoritos, lista para assistir, avaliações e painel de admin.

Projeto acadêmico de **Qualidade de Software, Testes Automatizados e Integração Contínua** (Grau Técnico — Ithalo, Henrique e Arthur). O trabalho é avaliado pelos testes e pelo CI tanto quanto pela aplicação em si. **Nunca sacrifique os testes para "fazer funcionar".**

- Repositório: `https://github.com/ithalo098/cineverse` (público, branch principal: `main`)
- Idioma do projeto: português brasileiro (código, comentários, mensagens e interface).
- Idioma de resposta ao usuário: português brasileiro, curto e direto.

## 2. Stack — não troque sem motivo e sem avisar

| Camada | Tecnologia | Versão travada / observação |
| --- | --- | --- |
| Frontend | React 19 + TypeScript + Vite + Tailwind CSS 4 + React Router 7 + Axios + React Query | **Vite 6.3.0 (`overrides` no `package.json` raiz). NÃO subir para Vite 7** — o Vite 7 exige Node ≥ 20.19/22.12 e o computador do Ithalo tem Node 20.10.0. |
| Backend | Node.js + Express 5 + TypeScript + JWT + Zod + bcryptjs | `backend/package.json` |
| Banco | PostgreSQL 16 + Prisma ORM 6 | `backend/prisma/schema.prisma` |
| Testes | Vitest, Supertest, Testing Library, MSW, Playwright | Ver seção 7 |
| Infra | Docker / Docker Compose, GitHub Actions | `.github/workflows/ci.yml`, `docker-compose.yml` |
| Node | **18+** (testado com 20.10.0 e 24) | Não exigir Node 22+ em lugar nenhum. |

## 3. Estrutura de pastas

```text
cineverse/
├── frontend/src/
│   ├── components/  # Navbar, SearchBar, MovieCard, FavoriteButton, ReviewForm, ProtectedRoute
│   ├── context/     # AuthContext
│   ├── lib/         # Cliente Axios (api.ts) + tipos
│   └── pages/       # Home, Login, Register, ForgotPassword, Catalog, MovieDetails,
│                    # SeriesDetails, Favorites, Watchlist, Profile, Admin, NotFound
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma                 # User, Genre, Movie, Series, Season, Episode,
│   │   │                                 # Favorite, WatchlistItem, Review, Session,
│   │   │                                 # PasswordResetToken, EmailVerificationToken
│   │   ├── migrations/0001_init/migration.sql
│   │   ├── migrations/migration_lock.toml
│   │   └── seed.ts                       # 18 filmes, 9 séries, 2 usuários
│   └── src/
│       ├── config/env.ts                 # Variáveis de ambiente (Zod)
│       ├── lib/                          # store (Prisma / memória), jwt, password (bcrypt),
│       │                                 # validation (Zod), errors, types, seed-data
│       ├── middleware/auth.ts            # Autenticação JWT + autorização ADMIN
│       ├── services/                     # catalog.service, permission.service, tmdb.service, posters.service
│       └── routes/                       # auth, catalog, user (favoritos/watchlist),
│                                         # reviews, admin
├── tests/                                # Ver seção 7 — NUNCA misturar as categorias
├── .github/workflows/ci.yml
├── docker-compose.yml                    # db (5432) e db-test (5433, profile test)
├── INICIAR.bat                           # Inicializador do Windows (ver seção 5)
└── README.md                             # Documentação pública do projeto
```

## 4. O que o projeto TEM (não remova, não "simplifique")

- **Autenticação real:** cadastro, login, logout, recuperação e redefinição de senha, alteração de senha, atualização de perfil, sessões com **JWT em cookie HttpOnly**, expiração de tokens e rate limiting no login. Senhas com hash **bcrypt — nunca em texto puro, nunca em log**.
- **Catálogo:** filmes e séries com detalhes, sinopse, elenco, diretor, temporadas e episódios, filmes/séries semelhantes.
- **Busca e filtros:** por título, ator, diretor e gênero; filtro por ano, classificação indicativa e avaliação; ordenação e paginação; estado vazio quando não há resultado.
- **Favoritos e lista para assistir** (com "marcar como assistido"), vinculados ao usuário autenticado, sem duplicatas.
- **Avaliações de 1 a 10 com comentários** — uma por usuário por título (atualizável), com média recalculada automaticamente.
- **Painel administrativo:** dashboard com estatísticas, cadastro/edição/exclusão de filmes e séries, gerenciamento de usuários e moderação de avaliações. Papéis `USER` e `ADMIN`.
- **Integração TMDB (opcional):** camada de serviço isolada (`backend/src/services/tmdb.service.ts`). Sem chave, o catálogo usa o banco local/seed (`source: "local"`); com chave, populares/top-rated usam a TMDB (`source: "tmdb"`).
- **Pôsteres reais sem chave (padrão):** camada de serviço isolada (`backend/src/services/posters.service.ts`) — iTunes Search API para filmes e TVmaze para séries, ambas públicas e sem cadastro. As rotas do catálogo trocam o placeholder (picsum) pela capa real em tempo de resposta, com cache em memória por título; se a API falhar ou o título não casar, o placeholder fica. Nunca quebra a resposta. Desligar com `DISABLE_POSTER_ENRICHMENT=true` (obrigatório nos testes e no E2E, que nunca dependem de internet). "Round 6" busca como "Squid Game" (apelido mapeado no serviço).

## 5. O que o projeto NÃO TEM e NÃO DEVE TER

- **IP NUNCA é identidade/autenticação.** Autenticação é **e-mail + senha + JWT**. O IP é registrado apenas para auditoria (LGPD) e nunca decide quem o usuário é. A conta tem que funcionar em redes e dispositivos diferentes. **Nunca implemente login, bloqueio ou identificação por IP.**
- **Nenhum streaming, download ou reprodução de conteúdo protegido.** Não adicione player de vídeo com conteúdo real, links de pirataria, torrents ou embeds não autorizados.
- **Exceção autorizada (2026-12-01, pelo Ithalo):** o botão "Assistir no Web Player" (`frontend/src/components/WebPlayerButton.tsx`) abre http://playerbr.webplayer.one/ em outra aba, nas páginas de filme e de série. É só um link externo: não faz login, não embute player e não guarda nenhuma credencial no repo — quem clica precisa do login do provedor. O trailer oficial (TrailerButton + TrailerPlayer) continua sendo o caminho de demonstração dentro do site. Não amplie essa exceção (sem auto-login, sem credencial no código, sem embed) sem pedir ao Ithalo de novo.
- **Nenhum preço, telefone, endereço ou dado real inventado.** O projeto não tem preços. Não invente dados de negócio.
- **Nenhum segredo no código, no frontend ou no Git** (ver seção 9).
- **As falas da apresentação NÃO vão no repositório.** As falas do Ithalo (a mais simples), do Henrique e do Arthur ficam só no chat. Não crie arquivo de fala no projeto.
- **Não crie arquivos de teste fora de `tests/` nem testes fora da sua categoria.**

## 6. Regras que já custaram horas de correção — NÃO QUEBRE DE NOVO

1. **JWT precisa de `jti` único (`crypto.randomUUID()` em `backend/src/lib/jwt.ts`).** O `iat` do JWT tem precisão de 1 segundo: sem `jti`, dois logins do mesmo usuário no mesmo segundo geram tokens idênticos e o `Session.tokenHash` estoura erro de duplicata (P2002). Existe teste de regressão para isso (`tests/regression/auth.regression.test.ts`). **Nunca remova o `jti`.**
2. **Migration `0001_init`: as chaves estrangeiras de `_MovieGenres` e `_SeriesGenres` já foram corrigidas uma vez (estavam trocadas) e o `migration_lock.toml` foi criado.** Não edite `migration.sql` já aplicada à mão. Mudança de banco = nova migration via Prisma (`npm run db:migrate:dev --workspace=backend`). O seed conecta gêneros por `id` depois de reler o banco.
3. **Vite 6, não 7** (ver seção 2). Não atualize `vite`, `@vitejs/plugin-react` nem o Node mínimo sem confirmar com o Ithalo.
4. **`npm run db:generate --workspace=backend` (Prisma Client) é obrigatório antes do primeiro uso** e sempre que o schema mudar. Erro `@prisma/client did not initialize yet` = falta esse passo, não é bug do código.
5. **`USE_MEMORY_DB=true` é só demonstração local sem Postgres.** Nunca use em produção.
6. **Windows: o projeto roda pelo CMD, nunca pelo PowerShell.** O PowerShell bloqueia o `npm.ps1` (política de execução). O `INICIAR.bat` verifica o Node ≥ 18, roda `npm install` se faltar `node_modules`, gera o Prisma Client e liga o projeto. O `.bat` usa **CRLF** (quebra de linha do Windows) — nunca salve o `INICIAR.bat` com LF, e nunca use `for /f` para checar a versão do Node (a checagem atual usa `node -e`, que funciona).
7. **Não reescreva o projeto inteiro nem troque a stack para "melhorar".** Mudança grande só com pedido explícito do Ithalo.

## 7. Testes — o coração do trabalho

A suíte é separada por categoria e **cada categoria roda sozinha**. Não junte, não renomeie as pastas e não apague um teste para fazer o CI passar. Se um teste falha, o código está errado (ou o teste está desatualizado por uma mudança real de regra — nesse caso, atualize o teste e explique o porquê no commit).

| Categoria | Comando | Onde | Ferramenta | Quantidade atual |
| --- | --- | --- | --- | --- |
| Unitários | `npm run test:unit` | `tests/unit/` (12 arquivos) | Vitest | 120 testes |
| Integração | `npm run test:integration` | `tests/integration/` (8 arquivos) | Vitest + Supertest | 58 testes |
| Componentes | `npm run test:components` | `tests/components/` (15 arquivos) | Vitest + Testing Library + MSW | 47 testes |
| Regressão | `npm run test:regression` | `tests/regression/` (5 arquivos) | Vitest + Supertest | 22 testes |
| E2E | `npm run test:e2e` | `tests/e2e/` (7 specs) | Playwright (Chromium) | 30 testes |
| **Tudo** | `npm run test:all` | — | Todas em sequência | **277 testes** |
| Cobertura | `npm run test:coverage` | relatório HTML em `coverage/` | Vitest | Ver metas abaixo |

Executar um arquivo só:

```bash
npx vitest run tests/unit/auth.service.test.ts
npx vitest run tests/integration/auth.integration.test.ts
npx vitest run tests/components/LoginForm.test.tsx
npx playwright test tests/e2e/authentication.e2e.spec.ts
npx vitest run tests/regression/auth.regression.test.ts
```

- **Metas de cobertura** (módulos de negócio, `backend/src/services` e `backend/src/lib`): statements 80%, branches 75%, funções 80%, linhas 80%.
- **Resultado atual: statements 93,27% · branches 83,1% · funções 100% · linhas 93,27%.** Não deixe a cobertura cair abaixo das metas.
- Integração usa o banco de testes (PostgreSQL no CI) ou o modo em memória local (`USE_MEMORY_DB=true`). Unitários e componentes usam mocks (MSW) e nunca dependem de internet ou da TMDB. E2E sobe a aplicação real (backend + frontend) e usa dados exclusivos por execução.
- **CI (`.github/workflows/ci.yml`):** dispara em `push` e `pull_request` na `main`. Ordem: checkout → Node 22 → `npm ci` → `prisma generate` → migrations → seed → unitários → componentes → integração → regressão → cobertura → build backend + frontend → Playwright Chromium → E2E. **O pipeline falha se qualquer teste obrigatório falhar.** Não anote o número da run aqui — ele fica desatualizado a cada push. Confira o CI atual com `gh run list --repo ithalo098/cineverse --limit 3`.

## 8. Como rodar (local)

```bash
git clone https://github.com/ithalo098/cineverse.git
cd cineverse
npm install
docker compose up -d db        # sobe o Postgres na porta 5432
npm run db:migrate --workspace=backend
npm run db:seed --workspace=backend   # 18 filmes, 9 séries, 2 usuários
npm run dev                    # backend http://localhost:4000 + frontend http://localhost:5173
```

- Banco de testes separado: `docker compose --profile test up -d db-test` (porta 5433).
- Sem Postgres: `USE_MEMORY_DB=true npm run dev:backend` (só demonstração local).
- Windows: dois cliques em `INICIAR.bat` (ou `INICIAR.bat` no CMD) — não fechar a janela preta.
- Usuários do seed: admin `admin@cineverse.dev` / `Admin123!` · usuário `usuario@cineverse.dev` / `Usuario123!` (contas de teste do seed, já públicas no README — não são credenciais reais de ninguém).

## 9. SEGREDOS E GITIGNORE — LEIA COM ATENÇÃO, ISTO É OBRIGATÓRIO

**Nunca suba para o GitHub (nem por acidente):**

- `.env` e qualquer `.env.*` (não existe mais `.env.example` no projeto — as variáveis vão direto no `.env` local, que nunca é commitado).
- Chaves e certificados: `*.key`, `*.pem`, `*.p12`, `*.pfx`, `*.crt`, `id_rsa*`.
- Pastas/arquivos de credenciais: `secrets/`, `credentials.json`, `*.credentials`.
- Chaves de API reais (TMDB, etc.) e `JWT_SECRET` real — vão só em variável de ambiente local (`.env`) ou em segredo do CI, nunca no código, nunca no frontend, nunca em log, nunca em print, nunca em mensagem de commit.
- Gerados localmente: `node_modules/`, `dist/`, `build/`, `coverage/`, `playwright-report/`, `test-results/`, `*.log`, `.DS_Store`, `.prisma-engines/`, `tsconfig.tsbuildinfo`.

> `agentes.md` **não** entra nesta lista: ele é versionado e vai para o GitHub (ver o topo do arquivo). Nunca coloque segredo nenhum dentro dele — se um dia precisar registrar uma chave ou senha, use o `.env` local, nunca este arquivo.

**Antes de qualquer `git add` / commit, confira com `git status` e `git diff --cached --name-only` se nenhum arquivo da lista acima entrou.** Se um segredo já foi commitado por engano, avise o Ithalo imediatamente — não basta apagar o arquivo no commit seguinte, o histórico guarda o valor.

O `.gitignore` atual já cobre tudo isso. **Não remova nenhuma linha do `.gitignore` sem pedir ao Ithalo.**

## 10. Como fazer uma alteração sem quebrar o projeto (checklist da IA)

1. Leia este arquivo e o `README.md`. Se a tarefa tocar em auth, banco, JWT ou testes, leia também o arquivo exato que vai mudar antes de editar.
2. Faça a menor mudança possível para o pedido. Não refatore o que não foi pedido.
3. Se mudar o schema do Prisma: crie migration nova, rode `prisma generate`, rode o seed e os testes de integração.
4. Se mudar regra de negócio: atualize ou crie o teste da categoria certa (unitário para regra isolada, integração para rota/banco, regressão se for um bug que voltou, E2E se for fluxo de usuário).
5. Antes de dizer que terminou, rode nesta ordem e só entregue com tudo verde:
   ```bash
   npm run test:all
   npm run build
   ```
   E confira o typecheck se mexeu em TypeScript (`npm run typecheck --workspace=backend` / `--workspace=frontend`).
6. Se algum teste falhar, investigue a causa real (ver seção 6) — não apague o teste, não baixe a meta de cobertura, não marque o teste como `skip`.
7. Commits: um commit por mudança lógica, mensagem clara em português, sem segredo na mensagem. Não use `git push --force` nem reescreva o histórico da `main`.
8. Entregue ao usuário com evidência (número de testes, resultado do CI, o que mudou e onde olhar), não só com "pronto".

## 11. API (resumo)

Base: `http://localhost:4000/api` — rotas em `backend/src/routes/`: `auth.routes.ts` (cadastro, login, logout, recuperação de senha), `catalog.routes.ts` (filmes/séries, busca, filtros, populares), `user.routes.ts` (favoritos, watchlist), `reviews.routes.ts` (avaliações), `admin.routes.ts` (dashboard, CRUD de títulos, usuários, moderação). Detalhes completos no `README.md`.

## 12. Em caso de dúvida

Pergunte ao Ithalo antes de: trocar versão de dependência principal, mudar a autenticação, mudar o banco/migration, apagar ou reescrever testes, ou subir qualquer arquivo novo para o GitHub. **Na dúvida, não quebre o que está verde: pergunte.**
