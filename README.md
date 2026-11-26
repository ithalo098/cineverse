# CINEVERSE — Plataforma de Filmes e Séries

Aplicação web completa para consulta, descoberta, organização e avaliação de
filmes e séries — semelhante visualmente a Netflix, Prime Video e IMDb, mas sem
reproduzir conteúdo protegido ou oferecer streaming não autorizado.

Projeto acadêmico de **Qualidade de Software, Testes Automatizados e
Integração Contínua**: além da aplicação funcional (backend, banco de dados,
autenticação real e regras de negócio), o projeto inclui uma suíte de testes
automatizados separada por categoria e pipeline de CI com GitHub Actions.

## Funcionalidades

- **Catálogo** de filmes e séries com detalhes, sinopse, elenco, diretor,
  temporadas e episódios, filmes/séries semelhantes.
- **Pesquisa e filtros**: por título, ator, diretor e gênero; filtro por ano,
  classificação indicativa e avaliação; ordenação e paginação; estado vazio
  quando não há resultados.
- **Autenticação real**: cadastro, login, logout, recuperação e redefinição de
  senha, alteração de senha, atualização de perfil, sessões com JWT em cookie
  HttpOnly, expiração de tokens e rate limiting. Senhas com hash bcrypt
  (nunca em texto puro). **O IP nunca é usado como identidade** — ele é
  registrado apenas para auditoria, conforme a LGPD. A conta funciona em
  diferentes redes e dispositivos.
- **Favoritos** e **lista para assistir** (com "marcar como assistido"),
  vinculados ao usuário autenticado, sem duplicatas.
- **Avaliações** de 1 a 10 com comentários — uma por usuário por título
  (atualizável), com média recalculada automaticamente.
- **Painel administrativo**: dashboard com estatísticas, cadastro/edição/
  exclusão de filmes e séries, gerenciamento de usuários e moderação de
  avaliações. Papéis `USER` e `ADMIN`.
- **Integração com a TMDB** (opcional): camada de serviço isolada para filmes
  populares, mais bem avaliados, séries e detalhes. Sem chave, o catálogo usa
  o banco local (seed). A chave fica em variável de ambiente e nunca vai para
  o frontend ou para o GitHub.

## Tecnologias

| Camada | Tecnologias |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, React Router 7, Axios, React Query |
| Backend | Node.js, Express 5, TypeScript, API REST, JWT, Zod |
| Banco | PostgreSQL 16, Prisma ORM |
| Testes | Vitest, Supertest, Testing Library, MSW, Playwright |
| Infra | Docker, Docker Compose, GitHub Actions, ESLint, Prettier |

## Requisitos

- Node.js 18+ e npm 10+ (o projeto usa Vite 6, que funciona a partir do Node 18 — testado com Node 20.10 e Node 24)
- PostgreSQL 16 **ou** Docker (para subir o banco com `docker compose up -d db`)
- Sem Postgres disponível, é possível rodar em modo demonstração com
  `USE_MEMORY_DB=true` (armazenamento em memória, apenas para desenvolvimento
  local — nunca em produção).

## Instalação

```bash
git clone https://github.com/ithalo098/cineverse.git
cd cineverse
cp .env.example .env   # ajuste JWT_SECRET e, se tiver, TMDB_API_KEY
npm install
```

### Banco de dados (PostgreSQL)

```bash
docker compose up -d db        # sobe o Postgres na porta 5432
npm run db:migrate --workspace=backend   # aplica as migrations
npm run db:seed --workspace=backend      # popula 12 filmes, 6 séries e 2 usuários
```

Para o banco de testes (separado): `docker compose --profile test up -d db-test`.

### Como iniciar

```bash
npm run dev              # backend (http://localhost:4000) + frontend (http://localhost:5173)
npm run dev:backend      # só o backend
npm run dev:frontend     # só o frontend
```

No Windows, dê dois cliques em `INICIAR.bat`: ele verifica o Node.js,
instala as dependências se faltarem, gera o Prisma Client
(`npm run db:generate --workspace=backend`) e liga o projeto.
Depois de clonar o repositório pela primeira vez, rode também:

```bash
npm run db:generate --workspace=backend   # gera o Prisma Client (obrigatório antes do primeiro uso)
```

Sem Postgres na máquina, use o modo demonstração:

```bash
USE_MEMORY_DB=true npm run dev:backend
```

### Usuários do seed

| Papel | E-mail | Senha |
| --- | --- | --- |
| Administrador | `admin@cineverse.dev` | `Admin123!` |
| Usuário comum | `usuario@cineverse.dev` | `Usuario123!` |

### Configuração da TMDB (opcional)

1. Crie uma conta em <https://www.themoviedb.org> e gere uma chave de API.
2. Defina `TMDB_API_KEY=sua-chave` no `.env`.
3. Com a chave, `/api/movies/popular` e `/api/movies/top-rated` passam a
   responder com dados da TMDB (`source: "tmdb"`); sem ela, usam o banco
   local (`source: "local"`).

## Testes

Cada categoria é executada separadamente:

| Categoria | Comando | Ferramentas |
| --- | --- | --- |
| Unitários | `npm run test:unit` | Vitest — `tests/unit/` |
| Integração | `npm run test:integration` | Vitest + Supertest — `tests/integration/` |
| Componentes | `npm run test:components` | Vitest + Testing Library + MSW — `tests/components/` |
| E2E | `npm run test:e2e` | Playwright — `tests/e2e/` |
| Regressão | `npm run test:regression` | Vitest + Supertest — `tests/regression/` |
| Cobertura | `npm run test:coverage` | Vitest (relatório HTML em `coverage/`) |
| Tudo | `npm run test:all` | Todas as categorias em sequência |
| Assistir | `npm run test:watch` | Vitest em modo watch (unitários) |

Executar um arquivo individualmente:

```bash
npx vitest run tests/unit/auth.service.test.ts
npx vitest run tests/integration/auth.integration.test.ts
npx vitest run tests/components/LoginForm.test.tsx
npx playwright test tests/e2e/authentication.e2e.spec.ts
npx vitest run tests/regression/auth.regression.test.ts
```

Os testes de integração usam o banco de testes (PostgreSQL no CI) ou o modo
em memória local (`USE_MEMORY_DB=true`). Os testes E2E sobem a aplicação real
(backend + frontend) e usam dados exclusivos por execução. Os testes unitários
e de componentes usam mocks (MSW) e nunca dependem de internet ou da TMDB.

### Cobertura

Metas aplicadas aos módulos de negócio (`backend/src/services` e
`backend/src/lib`): statements 80%, branches 75%, funções 80%, linhas 80%.
Resultado atual: **statements 90,67% · branches 88,17% · funções 100% ·
linhas 90,67%**.

## GitHub Actions

O workflow `.github/workflows/ci.yml` dispara em `push` e `pull_request` na
branch `main` e executa, nesta ordem: checkout, Node.js 22, `npm ci`,
PostgreSQL de testes, migrations, seed, testes unitários, de componentes, de
integração, de regressão, cobertura, build do backend e do frontend, e testes
E2E. **O pipeline falha se qualquer teste obrigatório falhar.** Os relatórios
de cobertura e do Playwright são publicados como artefatos.

## Estrutura de pastas

```text
cineverse/
├── frontend/            # React + TypeScript + Vite + Tailwind
│   └── src/
│       ├── components/  # Navbar, SearchBar, MovieCard, FavoriteButton, ReviewForm, ProtectedRoute
│       ├── context/     # AuthContext
│       ├── lib/         # Cliente Axios + tipos
│       └── pages/       # Home, Login, Cadastro, Recuperação, Catálogo,
│                        # Detalhes (filme/série), Favoritos, Minha Lista,
│                        # Perfil, Admin, 404
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma        # User, Movie, Series, Season, Episode, Genre,
│   │   │                        # Favorite, WatchlistItem, Review, Session,
│   │   │                        # PasswordResetToken, EmailVerificationToken
│   │   ├── migrations/0001_init/migration.sql
│   │   └── seed.ts              # 12 filmes, 6 séries, 2 usuários
│   └── src/
│       ├── config/      # Variáveis de ambiente
│       ├── lib/         # Prisma/store, JWT, bcrypt, Zod, tipos, erros
│       ├── middleware/  # Autenticação (JWT) e autorização (admin)
│       ├── services/    # Regras de negócio, permissões, TMDB
│       └── routes/      # auth, catálogo, favoritos/watchlist, avaliações, admin
├── tests/
│   ├── unit/            # 10 arquivos — auth, filmes, avaliações, favoritos,
│   │                    # watchlist, permissões, senha, validação, recomendação
│   ├── integration/     # 7 arquivos — auth, filmes, favoritos, watchlist,
│   │                    # avaliações, admin, TMDB
│   ├── components/      # 10 arquivos + mocks MSW
│   ├── e2e/             # 7 specs Playwright
│   └── regression/      # 5 arquivos — auth, filmes, favoritos, avaliações, permissões
├── .github/workflows/ci.yml
├── docker-compose.yml
├── .env.example
└── README.md
```

## API (resumo)

Base: `http://localhost:4000/api`

| Método | Rota | Auth | Descrição |
| --- | --- | --- | --- |
| GET | `/health` | — | Saúde da API |
| POST | `/auth/register` | — | Cadastro |
| POST | `/auth/login` | — | Login (rate limiting) |
| POST | `/auth/logout` | ✓ | Logout (invalida sessão) |
| GET | `/auth/me` | ✓ | Usuário atual |
| PATCH | `/auth/me` | ✓ | Atualizar perfil |
| POST | `/auth/change-password` | ✓ | Alterar senha |
| POST | `/auth/forgot-password` | — | Solicitar redefinição |
| POST | `/auth/reset-password` | — | Redefinir senha |
| GET | `/movies?q&genre&year&rating&sort&page&limit` | — | Listar filmes |
| GET | `/movies/popular`, `/movies/top-rated` | — | Populares / mais bem avaliados |
| GET | `/movies/:id` | — | Detalhes + semelhantes |
| GET | `/series`, `/series/:id` | — | Séries (+ temporadas e episódios) |
| GET | `/genres` | — | Gêneros |
| POST/PUT/DELETE | `/movies/:id`, `/series/:id` | Admin | CRUD (admin) |
| GET/POST/DELETE | `/favorites` | ✓ | Favoritos |
| GET/POST/PATCH/DELETE | `/watchlist` | ✓ | Lista para assistir |
| GET/POST | `/movies/:id/reviews`, `/series/:id/reviews` | ✓ POST | Avaliações |
| DELETE | `/reviews/:id` | ✓ | Excluir avaliação |
| GET | `/admin/stats`, `/admin/users` | Admin | Dashboard |

## Segurança

- Senhas com hash bcrypt (12 rounds); nunca em texto puro.
- JWT com expiração, em cookie HttpOnly (`Secure` e `SameSite=Lax` em produção).
- Validação de entradas com Zod em todas as rotas.
- Rate limiting no login (padrão: 10 tentativas / 15 min; configurável por
  `LOGIN_RATE_LIMIT_MAX`).
- Helmet, CORS restrito ao frontend, proteção de rotas e de endpoints
  administrativos, logs sem dados sensíveis.
- Testes de segurança cobrem: login inválido, acesso sem autenticação,
  escalada de privilégios, acesso a dados de outro usuário, tokens inválidos
  e expirados, tentativas excessivas e manipulação de parâmetros.
- **IP não é credencial nem identificador**: é registrado apenas para
  auditoria de sessão (LGPD).

## Solução de problemas

- **Backend sem Postgres**: rode com `USE_MEMORY_DB=true` ou suba o banco com
  `docker compose up -d db`.
- **`@prisma/client did not initialize yet`**: rode
  `npm run db:generate --workspace=backend` (o `INICIAR.bat` já faz isso
  sozinho no Windows).
- **Vite: `crypto.hash is not a function`**: o Node.js está desatualizado.
  O projeto usa Vite 6 e precisa do Node 18 ou maior — instale a versão LTS
  em <https://nodejs.org>.
- **Prisma: falha de download dos engines (ECONNRESET)**: em redes com proxy
  que interrompe o download do Node, gere o client usando um espelho local —
  baixe os binários com `curl` para `binaries.prisma.sh` e sirva-os com
  `PRISMA_ENGINES_MIRROR=http://localhost:8765` (ver `scripts/` no histórico
  do projeto). No GitHub Actions isso não é necessário.
- **E2E falhando por rate limiting**: o backend de testes usa
  `LOGIN_RATE_LIMIT_MAX=1000` (já configurado no `playwright.config.ts`).
- **Porta 4000 ou 5173 ocupada**: pare o processo anterior antes de rodar
  `npm run dev` ou os testes E2E.

## Licença

Projeto acadêmico — uso educacional.
