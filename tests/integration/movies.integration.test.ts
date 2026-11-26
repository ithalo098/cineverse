// @vitest-environment node
import { describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "@backend/app";

process.env.USE_MEMORY_DB = "true";
process.env.JWT_SECRET = "teste-integracao-segredo-32-caracteres";

const app = createApp();

describe("movies.integration — GET /api/movies", () => {
  it("lista filmes com paginação", async () => {
    const res = await request(app).get("/api/movies?limit=5&page=1");
    expect(res.status).toBe(200);
    expect(res.body.total).toBeGreaterThanOrEqual(12);
    expect(res.body.data).toHaveLength(5);
    expect(res.body.totalPages).toBeGreaterThanOrEqual(3);
  });

  it("pesquisa por título", async () => {
    const res = await request(app).get("/api/movies?q=duna");
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    expect(res.body.data[0].title).toMatch(/Duna/i);
  });

  it("pesquisa sem resultados retorna lista vazia", async () => {
    const res = await request(app).get("/api/movies?q=zzz-inexistente-zzz");
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(0);
    expect(res.body.data).toEqual([]);
  });

  it("filtra por gênero", async () => {
    const res = await request(app).get("/api/movies?genre=Drama");
    expect(res.status).toBe(200);
    expect(res.body.data.every((m: { genres: string[] }) => m.genres.includes("Drama"))).toBe(true);
  });

  it("filtra por ano", async () => {
    const res = await request(app).get("/api/movies?year=2024");
    expect(res.status).toBe(200);
    expect(res.body.data.every((m: { releaseYear: number }) => m.releaseYear === 2024)).toBe(true);
  });

  it("ordena por título", async () => {
    const res = await request(app).get("/api/movies?sort=title&limit=100");
    const titles = res.body.data.map((m: { title: string }) => m.title);
    const sorted = [...titles].sort((a, b) => a.localeCompare(b, "pt-BR"));
    expect(titles).toEqual(sorted);
  });
});

describe("movies.integration — GET /api/movies/:id", () => {
  it("retorna detalhes com filmes semelhantes", async () => {
    const list = await request(app).get("/api/movies?limit=1");
    const id = list.body.data[0].id as string;
    const res = await request(app).get(`/api/movies/${id}`);
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(id);
    expect(Array.isArray(res.body.similar)).toBe(true);
  });

  it("filme inexistente retorna 404", async () => {
    const res = await request(app).get("/api/movies/id-que-nao-existe");
    expect(res.status).toBe(404);
  });
});

describe("movies.integration — séries", () => {
  it("lista séries com temporadas", async () => {
    const res = await request(app).get("/api/series?limit=3");
    expect(res.status).toBe(200);
    expect(res.body.total).toBeGreaterThanOrEqual(6);
  });

  it("detalhe da série inclui temporadas e episódios", async () => {
    const list = await request(app).get("/api/series?limit=1");
    const id = list.body.data[0].id as string;
    const res = await request(app).get(`/api/series/${id}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.seasons)).toBe(true);
    expect(res.body.seasons.length).toBeGreaterThan(0);
    expect(res.body.seasons[0].episodes.length).toBeGreaterThan(0);
  });

  it("série inexistente retorna 404", async () => {
    const res = await request(app).get("/api/series/id-que-nao-existe");
    expect(res.status).toBe(404);
  });

  it("lista gêneros", async () => {
    const res = await request(app).get("/api/genres");
    expect(res.status).toBe(200);
    expect(res.body).toContain("Drama");
  });
});
