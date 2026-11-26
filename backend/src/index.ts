import { createApp } from "./app";
import { env } from "./config/env";
import { getStore } from "./lib/store";

async function main(): Promise<void> {
  const store = await getStore();
  const usingMemory = env.useMemoryDb || !env.databaseUrl;
  const app = createApp();
  app.listen(env.port, () => {
    console.log(`[cineverse] API rodando em http://localhost:${env.port}`);
    console.log(`[cineverse] Banco: ${usingMemory ? "memória (USE_MEMORY_DB / sem Postgres)" : "PostgreSQL"}`);
    console.log(`[cineverse] Frontend esperado em ${env.frontendUrl}`);
  });
  void store;
}

main().catch((err) => {
  console.error("[cineverse] Falha ao iniciar:", err);
  process.exit(1);
});
