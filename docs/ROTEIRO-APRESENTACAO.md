# Roteiro de demonstração — Cineverse

Guia rápido para apresentar o projeto ao vivo. Dura cerca de 10 minutos.
Os números abaixo foram verificados em 2026-12-01 (263 testes aprovados, 0 reprovados).

## Antes de começar

Deixe aberto, nesta ordem:

1. O site rodando (`npm run dev` — backend na porta 4000, frontend na 5173)
2. Um terminal na pasta do projeto
3. O repositório no GitHub, na aba Actions
4. O arquivo `.github/workflows/ci.yml`

## 1. O sistema funcionando (2 min)

Entre com a conta admin e mostre o fluxo principal:

| Quem | E-mail | Senha |
| --- | --- | --- |
| Admin | `admin@cineverse.dev` | `Admin123!` |
| Usuário | `usuario@cineverse.dev` | `Usuario123!` |

1. Busque um filme no catálogo e abra os detalhes.
2. Favorite o filme e coloque na lista "para assistir".
3. Avalie de 1 a 10 e comente.
4. Entre no painel do admin e mostre os números do site.

Fala sugerida: "O Cineverse é um catálogo de filmes e séries. Aqui eu busco,
favorito, monto minha lista e avalio — e o admin cadastra filmes e gerencia
usuários."

## 2. Os testes no terminal (4 min)

Rode a suíte completa e leia o resumo em voz alta:

```bash
npm run test:all
```

Números para citar (verificados):

| Categoria | Comando | Testes |
| --- | --- | --- |
| Unitários | `npm run test:unit` | 116 |
| Componentes | `npm run test:components` | 37 |
| Integração | `npm run test:integration` | 58 |
| Regressão | `npm run test:regression` | 22 |
| E2E | `npm run test:e2e` | 30 |
| **Total** | `npm run test:all` | **263** |

Como ler o resultado do Vitest: cada arquivo aparece com ✓ e o resumo final
mostra `Test Files X passed` e `Tests Y passed`. Se algo falhar, aparece × /
FAIL em vermelho e o comando termina com erro. Cobertura
(`npm run test:coverage`): 93,27% das linhas, 83,1% dos ramos, 100% das
funções — acima da meta do trabalho (80% / 75% / 80%).

## 3. O GitHub Actions e a regressão (2 min)

1. Abra `.github/workflows/ci.yml` e aponte: dispara em `push` e
   `pull_request` na `main`, sobe o Postgres 16, roda `npm ci`, gera o
   Prisma Client, migrations, seed e depois todas as categorias de teste,
   cobertura, build e E2E com Chromium.
2. Na aba Actions, mostre as execuções verdes: "depois de cada alteração, a
   suíte rodou de novo — esse histórico é a demonstração prática de
   regressão."

## 4. Fechamento (30 s)

"O Cineverse tem testes unitários para as regras, de integração entre as
camadas, de componentes, de sistema para os fluxos completos, e a regressão
garantida pela suíte automatizada no GitHub Actions. O README traz os
comandos exatos e o repositório está liberado. Obrigado — estou à disposição
para as perguntas."

## Se algo falhar ao vivo

- **Teste falhou na hora:** não apague a tela. Leia a linha final, diga
  quantos passaram e qual falhou — saber ler a falha também é avaliado.
- **Sistema não subiu:** vá direto para os testes e o Actions, e diga que
  mostrará o fluxo pelo teste de sistema, que percorre a mesma jornada.
  Causa mais comum: o Prisma Client não foi gerado — o `npm run dev` já
  gera sozinho (script `predev`); se falhar, rode
  `npm run db:generate --workspace=backend`.
- **Internet caiu:** terminal e testes locais não dependem dela. Mostre o
  Actions por último, quando voltar — ou descreva o histórico que você
  conferiu antes.
