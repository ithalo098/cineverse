// @vitest-environment node
import { describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "@backend/app";
import { fetchPopularMovies, isTmdbConfigured } from "@backend/services/tmdb.service";

process.env.USE_MEMORY_DB = "true";
process.env.JWT_SECRET = "teste-integracao-segredo-32-caracteres";

const app = createApp();

describe("tmdb.integration — sem chave configurada", () => {
  it("a TMDB não está configurada no ambiente de testes", () => {
    expect(isTmdbConfigured()).toBe(false);
  });

  it("fetchPopularMovies falha de forma explícita sem chave (nunca silenciosa)", async () => {
    await expect(fetchPopularMovies()).rejects.toThrow(/TMDB_API_KEY/);
  });

  it("GET /movies/popular usa o catálogo local como fallback", async () => {
    const res = await request(app).get("/api/movies/popular");
    expect(res.status).toBe(200);
    expect(res.body.source).toBe("local");
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  it("GET /movies/top-rated usa o catálogo local como fallback", async () => {
    const res = await request(app).get("/api/movies/top-rated");
    expect(res.status).toBe(200);
    expect(res.body.source).toBe("local");
  });
});
