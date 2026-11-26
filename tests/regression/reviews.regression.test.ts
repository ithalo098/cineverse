// @vitest-environment node
// Regressão: alterar o cálculo da avaliação não pode quebrar a média nem duplicar avaliações.
import { describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "@backend/app";

process.env.USE_MEMORY_DB = "true";
process.env.JWT_SECRET = "teste-regressao-segredo-32-caracteres";

const app = createApp();
const suffix = () => Math.random().toString(36).slice(2, 8);

async function authedAgent() {
  const agent = request.agent(app);
  await agent.post("/api/auth/register").send({ name: "Reg", email: `reg-rev-${suffix()}@exemplo.com`, password: "Senha123" });
  return agent;
}

async function freshMovieId() {
  const admin = request.agent(app);
  await admin.post("/api/auth/login").send({ email: "admin@cineverse.dev", password: "Admin123!" });
  const created = await admin.post("/api/movies").send({ title: `Regressão ${suffix()}`, releaseYear: 2025, genres: ["Drama"] });
  return created.body.id as string;
}

describe("reviews.regression", () => {
  it("média reflete todas as avaliações após atualização", async () => {
    const movieId = await freshMovieId();
    const agentA = await authedAgent();
    const agentB = await authedAgent();
    await agentA.post(`/api/movies/${movieId}/reviews`).send({ rating: 10 });
    await agentB.post(`/api/movies/${movieId}/reviews`).send({ rating: 6 });
    const movie = await request(app).get(`/api/movies/${movieId}`);
    expect(movie.body.reviewCount).toBe(2);
    expect(movie.body.averageRating).toBe(8);
  });

  it("atualizar a própria avaliação recalcula a média sem duplicar", async () => {
    const movieId = await freshMovieId();
    const agent = await authedAgent();
    await agent.post(`/api/movies/${movieId}/reviews`).send({ rating: 4 });
    await agent.post(`/api/movies/${movieId}/reviews`).send({ rating: 10 });
    const movie = await request(app).get(`/api/movies/${movieId}`);
    expect(movie.body.reviewCount).toBe(1);
    expect(movie.body.averageRating).toBe(10);
  });

  it("excluir avaliação recalcula a média", async () => {
    const movieId = await freshMovieId();
    const agentA = await authedAgent();
    const agentB = await authedAgent();
    const created = await agentA.post(`/api/movies/${movieId}/reviews`).send({ rating: 10 });
    await agentB.post(`/api/movies/${movieId}/reviews`).send({ rating: 6 });
    await agentA.delete(`/api/reviews/${created.body.id}`);
    const movie = await request(app).get(`/api/movies/${movieId}`);
    expect(movie.body.reviewCount).toBe(1);
    expect(movie.body.averageRating).toBe(6);
  });

  it("nota inválida continua rejeitada após mudanças na validação", async () => {
    const movieId = await freshMovieId();
    const agent = await authedAgent();
    expect((await agent.post(`/api/movies/${movieId}/reviews`).send({ rating: 0 })).status).toBe(400);
    expect((await agent.post(`/api/movies/${movieId}/reviews`).send({ rating: 11 })).status).toBe(400);
    expect((await request(app).get(`/api/movies/${movieId}`)).body.reviewCount).toBe(0);
  });
});
