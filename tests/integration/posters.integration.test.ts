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

describe("posters.integration — catálogo com capas reais sem chave", () => {
  beforeEach(() => {
    __clearPosterCache();
    process.env.DISABLE_POSTER_ENRICHMENT = "false";
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    process.env.DISABLE_POSTER_ENRICHMENT = "false";
  });

  it("GET /movies traz a capa real do iTunes para o filme que casa", async () => {
    stubPosterApis();
    const res = await request(app).get("/api/movies?limit=12");
    expect(res.status).toBe(200);
    const duna = res.body.data.find((m: { title: string }) => m.title === "Duna: Parte Dois");
    expect(duna).toBeDefined();
    expect(duna.posterUrl).toBe("https://is1-ssl.mzstatic.com/image/thumb/Video115/v4/aa/bb/600x600bb.jpg");
    const outro = res.body.data.find((m: { title: string }) => m.title === "O Poderoso Chefão");
    expect(outro.posterUrl).toContain("picsum.photos");
  });

  it("GET /series traz a capa real da TVmaze para a série que casa", async () => {
    stubPosterApis();
    const res = await request(app).get("/api/series?limit=10");
    expect(res.status).toBe(200);
    const bb = res.body.data.find((s: { title: string }) => s.title === "Breaking Bad");
    expect(bb).toBeDefined();
    expect(bb.posterUrl).toBe("https://static.tvmaze.com/uploads/images/original_untouched/1/100.jpg");
  });

  it("GET /movies/:id traz a capa real no detalhe", async () => {
    stubPosterApis();
    const list = await request(app).get("/api/movies?limit=12");
    const duna = list.body.data.find((m: { title: string }) => m.title === "Duna: Parte Dois");
    const res = await request(app).get(`/api/movies/${duna.id}`);
    expect(res.status).toBe(200);
    expect(res.body.posterUrl).toBe("https://is1-ssl.mzstatic.com/image/thumb/Video115/v4/aa/bb/600x600bb.jpg");
  });

  it("se as APIs caírem, o catálogo continua com o placeholder (nunca quebra)", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("rede caiu");
      }),
    );
    const res = await request(app).get("/api/movies?limit=12");
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThan(0);
    expect(res.body.data.every((m: { posterUrl: string }) => m.posterUrl.includes("picsum.photos"))).toBe(true);
  });

  it("com DISABLE_POSTER_ENRICHMENT=true, nada é buscado e o placeholder fica", async () => {
    process.env.DISABLE_POSTER_ENRICHMENT = "true";
    const fetchMock = vi.fn(async () => jsonResponse(ITUNES_DUNA));
    vi.stubGlobal("fetch", fetchMock);
    const res = await request(app).get("/api/movies?limit=12");
    expect(res.status).toBe(200);
    expect(res.body.data.every((m: { posterUrl: string }) => m.posterUrl.includes("picsum.photos"))).toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
