# CINEVERSE

Plataforma de filmes e séries feita por nós — Ithalo, Henrique e Arthur — para o trabalho de Qualidade de Software, Testes Automatizados e Integração Contínua do Grau Técnico.

É um catálogo no estilo Netflix: você procura um filme ou uma série, vê os detalhes, favorita, coloca na lista para assistir depois e avalia de 1 a 10. Tem login de verdade, e quem é admin consegue cadastrar filmes e gerenciar usuários.

Não tem streaming e não reproduz nada protegido. É só o catálogo, a conta do usuário e as avaliações. Na página de cada título há o botão "Assistir no Web Player", que só abre o site externo do Ithalo em outra aba (quem clica precisa do login do provedor).

## Como ficou

![Início — destaque da semana e filmes populares](docs/screenshots/home.png)

![Catálogo com busca e filtros](docs/screenshots/catalogo.png)

![Detalhes do filme, com avaliações e filmes semelhantes](docs/screenshots/detalhes.png)

![Tela de login](docs/screenshots/login.png)

![Painel do administrador](docs/screenshots/admin.png)

## O que dá pra fazer

- Ver o catálogo de filmes e séries, com sinopse, elenco, diretor, temporadas e episódios
- Buscar por título, ator, diretor ou gênero, e filtrar por ano, classificação e avaliação
- Criar conta, entrar, trocar a senha e recuperar a senha esquecida
- Favoritar e montar a lista de "para assistir", marcando o que já viu
- Avaliar de 1 a 10 e comentar — uma avaliação por pessoa em cada título
- Painel de admin: ver os números do site, cadastrar e excluir filmes, gerenciar usuários e avaliações

O login é por e-mail e senha, com JWT em cookie HttpOnly. O IP não identifica ninguém — ele só fica registrado para auditoria. A conta funciona em qualquer rede ou aparelho.

## Como rodar

No Windows, o jeito mais fácil é dar dois cliques no `INICIAR.bat`. Ele confere o Node, instala o que falta, gera o Prisma Client e liga tudo. Depois é só abrir `http://localhost:5173` e não fechar a janela preta.

Se preferir rodar na mão:

```bash
git clone https://github.com/ithalo098/cineverse.git
cd cineverse
npm install
npm run dev              # backend na 4000 + frontend na 5173 (o dev já gera o Prisma Client sozinho na primeira vez)
npm run dev              # backend na 4000 + frontend na 5173
```

Com Postgres, suba o banco antes:

```bash
docker compose up -d db
npm run db:migrate --workspace=backend
npm run db:seed --workspace=backend   # 18 filmes, 9 séries e 2 usuários
```

Sem Postgres na máquina, dá pra ver o site em modo demonstração com `USE_MEMORY_DB=true` — os dados ficam só na memória, então não serve para uso real.

Precisa de Node 18 ou maior. O projeto usa Vite 6, que funciona no Node 20.10.

### Contas de teste (do seed)

| Quem | E-mail | Senha |
| --- | --- | --- |
| Admin | `admin@cineverse.dev` | `Admin123!` |
| Usuário | `usuario@cineverse.dev` | `Usuario123!` |

## Testes

Esse é o coração do trabalho: a suíte é separada por categoria e cada uma roda sozinha. O CI no GitHub roda todas elas a cada push na `main` — se alguma falhar, o pipeline falha.

| Categoria | Comando | Testes |
| --- | --- | --- |
| Unitários | `npm run test:unit` | 120 |
| Integração | `npm run test:integration` | 58 |
| Componentes | `npm run test:components` | 47 |
| Regressão | `npm run test:regression` | 22 |
| E2E | `npm run test:e2e` | 30 |
| Tudo | `npm run test:all` | **277** |

Cobertura atual: 93,27% das linhas, 83,1% dos ramos e 100% das funções. A meta do trabalho é 80% / 75% / 80%.

Dá pra rodar um arquivo só também, por exemplo `npx vitest run tests/unit/auth.service.test.ts` ou `npx playwright test tests/e2e/authentication.e2e.spec.ts`.

## Tecnologias

React 19, TypeScript, Vite 6 e Tailwind no frontend. Node, Express 5, Prisma e PostgreSQL 16 no backend. Vitest, Testing Library e Playwright nos testes. Docker e GitHub Actions na infra.

A integração com a TMDB é opcional: sem a chave, o catálogo usa os dados do banco local. Com a chave no `.env`, os populares e mais bem avaliados vêm da TMDB.

As capas dos filmes e séries já são as reais sem precisar de chave: o backend busca o pôster na API pública do iTunes (filmes) e na TVmaze (séries) e mostra no lugar da imagem genérica. Sem internet, continua a imagem genérica — o site nunca quebra por causa disso.

## Estrutura

```text
frontend/src/   # páginas, componentes, AuthContext, cliente da API
backend/src/    # rotas, serviços, JWT, validação com Zod
backend/prisma/ # schema, migration e seed
tests/          # unit, integration, components, regression, e2e
docs/screenshots/ # prints do app que aparecem aqui em cima
```

O guia completo para quem for mexer no projeto (regras, o que não pode mudar e o porquê) está no [`agentes.md`](agentes.md).

## Se der erro

- **`@prisma/client did not initialize yet`** — o `npm run dev` já gera o Prisma Client sozinho (script `predev`). Se ainda falhar, rode `npm run db:generate --workspace=backend` — pode ser a falta de internet na instalação, que impede o download dos binários do Prisma.
- **`crypto.hash is not a function`** — o Node está velho demais. Instale a versão LTS em https://nodejs.org.
- **Não abre no PowerShell** — use o CMD. O PowerShell bloqueia o `npm`.
- **Porta 4000 ou 5173 ocupada** — feche a janela preta anterior antes de rodar de novo.

## Licença

Projeto acadêmico, uso educacional.
