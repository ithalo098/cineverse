import { describe, it, expect } from "vitest";
import { SEED_MOVIES, SEED_SERIES, SEED_GENRES, posterUrl } from "@backend/lib/seed-data";

describe("seed-data — catálogo inicial", () => {
  it("tem 18 filmes e 9 séries", () => {
    expect(SEED_MOVIES).toHaveLength(18);
    expect(SEED_SERIES).toHaveLength(9);
  });

  it("todo filme e toda série tem trailer oficial do YouTube", () => {
    const youtube = /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/;
    for (const m of SEED_MOVIES) {
      expect(m.trailerUrl, m.title).toMatch(youtube);
    }
    for (const s of SEED_SERIES) {
      expect(s.trailerUrl, s.title).toMatch(youtube);
    }
  });

  it("todo filme e toda série tem pôster real (nada de placeholder)", () => {
    const real = /^https:\/\/(image\.tmdb\.org|static\.tvmaze\.com|upload\.wikimedia\.org)\/.+/;
    for (const m of SEED_MOVIES) {
      expect(posterUrl(m.slug), m.title).toMatch(real);
    }
    for (const s of SEED_SERIES) {
      expect(posterUrl(s.slug), s.title).toMatch(real);
    }
  });

  it("slugs são únicos e gêneros existem no catálogo", () => {
    const slugs = [...SEED_MOVIES.map((m) => m.slug), ...SEED_SERIES.map((s) => s.slug)];
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const m of SEED_MOVIES) {
      for (const g of m.genres) expect(SEED_GENRES).toContain(g);
    }
    for (const s of SEED_SERIES) {
      for (const g of s.genres) expect(SEED_GENRES).toContain(g);
      expect(s.seasons.length).toBeGreaterThan(0);
      expect(s.seasons[0].episodes.length).toBeGreaterThan(0);
    }
  });
});
