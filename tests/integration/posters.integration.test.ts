// @vitest-environment node
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import request from "supertest";
import { createApp } from "@backend/app";
import { __clearPosterCache } from "@backend/services/posters.service";

process.env.USE_MEMORY_DB = "true";
process.env.JWT_SECRET = "teste-integracao-segredo-32-caracteres";
process.env.DISABLE_POSTER_ENRICHMENT = "false";

const app = createApp();

function jsonResponse(body: unknown): Response {
  return new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } });
}

// As capas reais agora vivem no seed (seed-data.ts, verificadas uma a uma em
// 2026-12-01). O enrichment (posters.service) só troca placeholder — por isso
// estes testes provam que o catálogo já nasce real e que a API mockada não
// sobrescreve a capa do seed. O comportamento do enrichment para placeholders
// continua coberto em tests/unit/posters.unit.test.ts.
const DUNA_POSTER = "https://image.tmdb.org/t/p/w500/6izwz7rsy95ARzTR3poZ8H6c5pp.jpg";
const CHEFAO_POSTER = "https://image.tmdb.org/t/p/w500/y03tzUKvkRCYwJ5NWys4W4bnS9m.jpg";
const BB_POSTER = "https://static.tvmaze.com/uploads/images/original_untouched/501/1253519.jpg";

const ITUNES_DUNA = {
  resultCount: 1,
  results: [
    {
      trackName: "Duna: Parte Dois",
      artworkUrl100: "https://is1-ssl.mzstatic.com/image/thumb/Video115/v4/aa/bb/100x100bb.jpg",
      releaseDate: "2024-02-28T08:00:00Z",
    },
  ],
};

const TVMAZE_BREAKING_BAD = [
  {
    show: {
      name: "Breaking Bad",
      image: { medium: "https://static.tvmaze.com/uploads/images/medium_portrait/1/100.jpg", original: "https://static.tvmaze.com/uploads/images/original_untouched/1/100.jpg" },
      premiered: "2008-01-20",
    },
  },
];

function stubPosterApis(): void {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      if (String(url).includes("itunes.apple.com")) return jsonResponse(ITUNES_DUNA);
      if (String(url).includes("api.tvmaze.com")) return jsonResponse(TVMAZE_BREAKING_BAD);
      throw new Error(`URL inesperada no teste: ${url}`);
    }),
  );
}

describe("posters.integration — catálogo com capas reais no seed", () => {
  beforeEach(() => {
    __clearPosterCache();
    process.env.DISABLE_POSTER_ENRICHMENT = "false";
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    process.env.DISABLE_POSTER_ENRICHMENT = "false";
  });

  it("GET /movies traz as capas reais do seed (a API mockada não sobrescreve)", async () => {
    stubPosterApis();
    const res = await request(app).get("/api/movies?limit=12");
    expect(res.status).toBe(200);
    const duna = res.body.data.find((m: { title: string }) => m.title === "Duna: Parte Dois");
    expect(duna).toBeDefined();
    expect(duna.posterUrl).toBe(DUNA_POSTER);
    const outro = res.body.data.find((m: { title: string }) => m.title === "O Poderoso Chefão");
    expect(outro.posterUrl).toBe(CHEFAO_POSTER);
    expect(res.body.data.every((m: { posterUrl: string }) => !m.posterUrl.includes("picsum.photos"))).toBe(true);
  });

  it("GET /series traz as capas reais do seed", async () => {
    stubPosterApis();
    const res = await request(app).get("/api/series?limit=10");
    expect(res.status).toBe(200);
    const bb = res.body.data.find((s: { title: string }) => s.title === "Breaking Bad");
    expect(bb).toBeDefined();
    expect(bb.posterUrl).toBe(BB_POSTER);
  });

  it("GET /movies/:id traz a capa real no detalhe", async () => {
    stubPosterApis();
    const list = await request(app).get("/api/movies?limit=12");
    const duna = list.body.data.find((m: { title: string }) => m.title === "Duna: Parte Dois");
    const res = await request(app).get(`/api/movies/${duna.id}`);
    expect(res.status).toBe(200);
    expect(res.body.posterUrl).toBe(DUNA_POSTER);
  });

  it("se as APIs caírem, o catálogo continua com as capas reais (nunca quebra)", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("rede caiu");
      }),
    );
    const res = await request(app).get("/api/movies?limit=12");
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThan(0);
    expect(res.body.data.every((m: { posterUrl: string }) => !m.posterUrl.includes("picsum.photos"))).toBe(true);
  });

  it("com DISABLE_POSTER_ENRICHMENT=true, nada é buscado e as capas reais ficam", async () => {
    process.env.DISABLE_POSTER_ENRICHMENT = "true";
    const fetchMock = vi.fn(async () => jsonResponse(ITUNES_DUNA));
    vi.stubGlobal("fetch", fetchMock);
    const res = await request(app).get("/api/movies?limit=12");
    expect(res.status).toBe(200);
    expect(res.body.data.every((m: { posterUrl: string }) => !m.posterUrl.includes("picsum.photos"))).toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
