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
  await agent.post("/api/auth/register").send({ name: "Rev", email: `rev-${suffix()}@exemplo.com`, password: "Senha123" });
  return agent;
}

async function firstMovieId() {
  const list = await request(app).get("/api/movies?limit=1");
  return list.body.data[0].id as string;
}

describe("reviews.integration", () => {
  it("cria avaliação e atualiza a média do filme", async () => {
    const agent = await authedAgent();
    const movieId = await firstMovieId();
    const create = await agent.post(`/api/movies/${movieId}/reviews`).send({ rating: 10, comment: "Obra-prima!" });
    expect(create.status).toBe(201);
    const movie = await request(app).get(`/api/movies/${movieId}`);
    expect(movie.body.averageRating).toBeGreaterThan(0);
    expect(movie.body.reviewCount).toBeGreaterThanOrEqual(1);
  });

  it("segunda avaliação do mesmo usuário atualiza em vez de duplicar", async () => {
    const agent = await authedAgent();
    const movieId = await firstMovieId();
    await agent.post(`/api/movies/${movieId}/reviews`).send({ rating: 8 });
    const again = await agent.post(`/api/movies/${movieId}/reviews`).send({ rating: 5, comment: "Mudei de ideia." });
    expect(again.status).toBe(201);
    const list = await request(app).get(`/api/movies/${movieId}/reviews`);
    const mine = list.body.filter((r: { comment?: string }) => r.comment === "Mudei de ideia.");
    expect(mine).toHaveLength(1);
    expect(mine[0].rating).toBe(5);
  });

  it("rejeita nota inválida (0 e 11) com 400", async () => {
    const agent = await authedAgent();
    const movieId = await firstMovieId();
    expect((await agent.post(`/api/movies/${movieId}/reviews`).send({ rating: 0 })).status).toBe(400);
    expect((await agent.post(`/api/movies/${movieId}/reviews`).send({ rating: 11 })).status).toBe(400);
  });

  it("exclui a própria avaliação", async () => {
    const agent = await authedAgent();
    const movieId = await firstMovieId();
    const created = await agent.post(`/api/movies/${movieId}/reviews`).send({ rating: 9 });
    const del = await agent.delete(`/api/reviews/${created.body.id}`);
    expect(del.status).toBe(200);
  });

  it("usuário não autenticado não pode avaliar (401)", async () => {
    const movieId = await firstMovieId();
    const res = await request(app).post(`/api/movies/${movieId}/reviews`).send({ rating: 8 });
    expect(res.status).toBe(401);
  });

  it("avalia série e lista avaliações da série", async () => {
    const agent = await authedAgent();
    const list = await request(app).get("/api/series?limit=1");
    const seriesId = list.body.data[0].id as string;
    const create = await agent.post(`/api/series/${seriesId}/reviews`).send({ rating: 9, comment: "Viciante!" });
    expect(create.status).toBe(201);
    const reviews = await request(app).get(`/api/series/${seriesId}/reviews`);
    expect(reviews.body.some((r: { comment?: string }) => r.comment === "Viciante!")).toBe(true);
  });
});
