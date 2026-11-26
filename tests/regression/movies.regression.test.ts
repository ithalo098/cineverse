// @vitest-environment node
// Regressão: alterar filtros/ordenação não pode quebrar a pesquisa nem a paginação.
import { describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "@backend/app";

process.env.USE_MEMORY_DB = "true";
process.env.JWT_SECRET = "teste-regressao-segredo-32-caracteres";

const app = createApp();

describe("movies.regression", () => {
  it("alterar filtros não quebra a pesquisa por título", async () => {
    const res = await request(app).get("/api/movies?q=duna&genre=Ficção Científica&sort=title");
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    expect(res.body.data[0].title).toMatch(/Duna/i);
  });

  it("paginação continua consistente após filtros", async () => {
    const page1 = await request(app).get("/api/movies?genre=Drama&limit=2&page=1");
    const page2 = await request(app).get("/api/movies?genre=Drama&limit=2&page=2");
    expect(page1.body.total).toBe(page2.body.total);
    const ids1 = page1.body.data.map((m: { id: string }) => m.id);
    const ids2 = page2.body.data.map((m: { id: string }) => m.id);
    expect(ids1.some((id: string) => ids2.includes(id))).toBe(false);
  });

  it("pesquisa sem resultados continua retornando estrutura paginada válida", async () => {
    const res = await request(app).get("/api/movies?q=zzz-sem-resultado-zzz");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ data: [], total: 0, page: 1, limit: 20, totalPages: 1 });
  });

  it("ordenação por avaliação não quebra a ordenação por popularidade", async () => {
    const byRating = await request(app).get("/api/movies?sort=rating&limit=100");
    const byPopularity = await request(app).get("/api/movies?sort=popularity&limit=100");
    expect(byRating.body.total).toBe(byPopularity.body.total);
    expect(byRating.body.data[0].averageRating).toBeGreaterThanOrEqual(byRating.body.data[1].averageRating);
  });

  it("detalhe do filme continua incluindo similares após mudanças no catálogo", async () => {
    const list = await request(app).get("/api/movies?limit=1");
    const res = await request(app).get(`/api/movies/${list.body.data[0].id}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.similar)).toBe(true);
  });
});
