import { describe, it, expect } from "vitest";
import { recommend } from "@backend/services/catalog.service";
import { isTmdbConfigured, tmdbImageUrl, fetchPopularMovies, fetchTopRatedMovies, fetchPopularSeries, fetchMovieDetails } from "@backend/services/tmdb.service";

describe("recommendation.service", () => {
  const items = [
    { id: "a", genres: ["Drama"], averageRating: 9, popularity: 90 },
    { id: "b", genres: ["Terror"], averageRating: 7, popularity: 80 },
    { id: "c", genres: ["Drama"], averageRating: 8, popularity: 85 },
  ];
  it("recomenda por gênero preferido", () => {
    const recs = recommend(items, new Set(), ["Drama"]);
    expect(recs[0].id).toBe("a");
  });
  it("recomenda por avaliação quando não há gênero preferido", () => {
    const recs = recommend(items, new Set(), []);
    expect(recs[0].id).toBe("a");
  });
  it("não recomenda itens já vistos", () => {
    const recs = recommend(items, new Set(["a", "c"]), ["Drama"]);
    expect(recs.map((r) => r.id)).toEqual(["b"]);
  });
  it("respeita o limite", () => {
    expect(recommend(items, new Set(), ["Drama"], 1)).toHaveLength(1);
  });
  it("retorna vazio quando tudo já foi visto", () => {
    expect(recommend(items, new Set(["a", "b", "c"]), ["Drama"])).toHaveLength(0);
  });
});

describe("tmdb.service — configuração", () => {
  it("sem chave, a TMDB não está configurada (usa catálogo local)", () => {
    // Em testes não há TMDB_API_KEY definida.
    expect(isTmdbConfigured()).toBe(false);
  });
  it("monta URL de imagem da TMDB", () => {
    expect(tmdbImageUrl("/abc.jpg")).toBe("https://image.tmdb.org/t/p/w500/abc.jpg");
    expect(tmdbImageUrl(null)).toBeNull();
  });
  it("consultas à TMDB falham de forma explícita sem chave", async () => {
    await expect(fetchPopularMovies()).rejects.toThrow(/TMDB_API_KEY/);
    await expect(fetchTopRatedMovies()).rejects.toThrow(/TMDB_API_KEY/);
    await expect(fetchPopularSeries()).rejects.toThrow(/TMDB_API_KEY/);
    await expect(fetchMovieDetails(1)).rejects.toThrow(/TMDB_API_KEY/);
  });
});
