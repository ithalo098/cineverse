// @vitest-environment node
// Regressão: alterar favoritos não pode perder dados existentes nem permitir duplicatas.
import { describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "@backend/app";

process.env.USE_MEMORY_DB = "true";
process.env.JWT_SECRET = "teste-regressao-segredo-32-caracteres";

const app = createApp();
const suffix = () => Math.random().toString(36).slice(2, 8);

async function authedAgent() {
  const agent = request.agent(app);
  await agent.post("/api/auth/register").send({ name: "Reg", email: `reg-fav-${suffix()}@exemplo.com`, password: "Senha123" });
  return agent;
}

async function movieIds(n: number) {
  const list = await request(app).get(`/api/movies?limit=${n}`);
  return list.body.data.map((m: { id: string }) => m.id as string);
}

describe("favorites.regression", () => {
  it("adicionar um favorito não remove os existentes", async () => {
    const agent = await authedAgent();
    const [m1, m2] = await movieIds(2);
    await agent.post("/api/favorites").send({ movieId: m1 });
    await agent.post("/api/favorites").send({ movieId: m2 });
    const list = await agent.get("/api/favorites");
    expect(list.body).toHaveLength(2);
  });

  it("remover um favorito não remove os outros", async () => {
    const agent = await authedAgent();
    const [m1, m2] = await movieIds(2);
    await agent.post("/api/favorites").send({ movieId: m1 });
    await agent.post("/api/favorites").send({ movieId: m2 });
    await agent.delete("/api/favorites").query({ movieId: m1 });
    const list = await agent.get("/api/favorites");
    expect(list.body).toHaveLength(1);
    expect(list.body[0].movie.id).toBe(m2);
  });

  it("favorito duplicado continua bloqueado após mudanças", async () => {
    const agent = await authedAgent();
    const [m1] = await movieIds(1);
    await agent.post("/api/favorites").send({ movieId: m1 });
    expect((await agent.post("/api/favorites").send({ movieId: m1 })).status).toBe(409);
    expect((await agent.get("/api/favorites")).body).toHaveLength(1);
  });

  it("favoritos de um usuário não vazam para outro após mudanças", async () => {
    const agentA = await authedAgent();
    const agentB = await authedAgent();
    const [m1] = await movieIds(1);
    await agentA.post("/api/favorites").send({ movieId: m1 });
    expect((await agentB.get("/api/favorites")).body).toHaveLength(0);
  });
});
