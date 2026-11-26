// @vitest-environment node
import { describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "@backend/app";

process.env.USE_MEMORY_DB = "true";
process.env.JWT_SECRET = "teste-integracao-segredo-32-caracteres";

const app = createApp();
const suffix = () => Math.random().toString(36).slice(2, 8);

async function authedAgent() {
  const agent = request.agent(app);
  const email = `fav-${suffix()}@exemplo.com`;
  await agent.post("/api/auth/register").send({ name: "Fav", email, password: "Senha123" });
  return agent;
}

async function firstMovieId() {
  const list = await request(app).get("/api/movies?limit=1");
  return list.body.data[0].id as string;
}

describe("favorites.integration", () => {
  it("adiciona e lista favorito", async () => {
    const agent = await authedAgent();
    const movieId = await firstMovieId();
    const add = await agent.post("/api/favorites").send({ movieId });
    expect(add.status).toBe(201);
    const list = await agent.get("/api/favorites");
    expect(list.status).toBe(200);
    expect(list.body.some((f: { movie?: { id: string } }) => f.movie?.id === movieId)).toBe(true);
  });

  it("impede favorito duplicado (409)", async () => {
    const agent = await authedAgent();
    const movieId = await firstMovieId();
    await agent.post("/api/favorites").send({ movieId });
    const dup = await agent.post("/api/favorites").send({ movieId });
    expect(dup.status).toBe(409);
  });

  it("remove favorito", async () => {
    const agent = await authedAgent();
    const movieId = await firstMovieId();
    await agent.post("/api/favorites").send({ movieId });
    const del = await agent.delete("/api/favorites").query({ movieId });
    expect(del.status).toBe(200);
    const list = await agent.get("/api/favorites");
    expect(list.body.some((f: { movie?: { id: string } }) => f.movie?.id === movieId)).toBe(false);
  });

  it("usuário não autenticado recebe 401", async () => {
    const movieId = await firstMovieId();
    const res = await request(app).post("/api/favorites").send({ movieId });
    expect(res.status).toBe(401);
    const list = await request(app).get("/api/favorites");
    expect(list.status).toBe(401);
  });

  it("favoritar filme inexistente retorna 404", async () => {
    const agent = await authedAgent();
    const res = await agent.post("/api/favorites").send({ movieId: "nao-existe" });
    expect(res.status).toBe(404);
  });

  it("favoritos são por usuário (isolamento)", async () => {
    const agentA = await authedAgent();
    const agentB = await authedAgent();
    const movieId = await firstMovieId();
    await agentA.post("/api/favorites").send({ movieId });
    const listB = await agentB.get("/api/favorites");
    expect(listB.body.some((f: { movie?: { id: string } }) => f.movie?.id === movieId)).toBe(false);
  });
});
