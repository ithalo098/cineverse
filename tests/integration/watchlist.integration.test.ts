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
  await agent.post("/api/auth/register").send({ name: "WL", email: `wl-${suffix()}@exemplo.com`, password: "Senha123" });
  return agent;
}

async function firstMovieId() {
  const list = await request(app).get("/api/movies?limit=1");
  return list.body.data[0].id as string;
}

describe("watchlist.integration", () => {
  it("cria item e consulta a lista", async () => {
    const agent = await authedAgent();
    const movieId = await firstMovieId();
    const add = await agent.post("/api/watchlist").send({ movieId });
    expect(add.status).toBe(201);
    expect(add.body.watched).toBe(false);
    const list = await agent.get("/api/watchlist");
    expect(list.body.some((w: { movie?: { id: string } }) => w.movie?.id === movieId)).toBe(true);
  });

  it("impede item duplicado (409)", async () => {
    const agent = await authedAgent();
    const movieId = await firstMovieId();
    await agent.post("/api/watchlist").send({ movieId });
    const dup = await agent.post("/api/watchlist").send({ movieId });
    expect(dup.status).toBe(409);
  });

  it("marca item como assistido", async () => {
    const agent = await authedAgent();
    const movieId = await firstMovieId();
    await agent.post("/api/watchlist").send({ movieId });
    const patch = await agent.patch("/api/watchlist/watched").send({ movieId, watched: true });
    expect(patch.status).toBe(200);
    expect(patch.body.watched).toBe(true);
  });

  it("exclui item da lista", async () => {
    const agent = await authedAgent();
    const movieId = await firstMovieId();
    await agent.post("/api/watchlist").send({ movieId });
    const del = await agent.delete("/api/watchlist").query({ movieId });
    expect(del.status).toBe(200);
    const list = await agent.get("/api/watchlist");
    expect(list.body).toHaveLength(0);
  });

  it("usuário não autenticado recebe 401", async () => {
    const res = await request(app).get("/api/watchlist");
    expect(res.status).toBe(401);
  });
});
