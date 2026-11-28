// @vitest-environment node
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  __clearPosterCache,
  fetchMoviePoster,
  fetchSeriesPoster,
  isPlaceholderPoster,
  isPosterEnrichmentEnabled,
  normalizeTitle,
  upscaleItunesArtwork,
  withRealPoster,
  withRealPosters,
} from "@backend/services/posters.service";

function jsonResponse(body: unknown): Response {
  return new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } });
}

const ITUNES_DUNA = {
  resultCount: 2,
  results: [
    {
      trackName: "Duna: Parte Dois",
      artworkUrl100: "https://is1-ssl.mzstatic.com/image/thumb/Video115/v4/aa/bb/100x100bb.jpg",
      releaseDate: "2024-02-28T08:00:00Z",
      primaryGenreName: "Ficção científica",
    },
    {
      trackName: "Duna",
      artworkUrl100: "https://is1-ssl.mzstatic.com/image/thumb/Video115/v4/cc/dd/100x100bb.jpg",
      releaseDate: "2021-10-21T07:00:00Z",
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

const TVMAZE_SQUID_GAME = [
  {
    show: {
      name: "Squid Game",
      image: { medium: "https://static.tvmaze.com/uploads/images/medium_portrait/2/200.jpg", original: "https://static.tvmaze.com/uploads/images/original_untouched/2/200.jpg" },
      premiered: "2021-09-17",
    },
  },
];

describe("posters.service — normalização e detecção de placeholder", () => {
  it("normalizeTitle tira acento, pontuação e caixa", () => {
    expect(normalizeTitle("O Senhor dos Anéis: A Sociedade do Anel")).toBe("o senhor dos aneis a sociedade do anel");
    expect(normalizeTitle("Corra!")).toBe("corra");
    expect(normalizeTitle("Whiplash: Em Busca da Perfeição")).toBe("whiplash em busca da perfeicao");
  });

  it("upscaleItunesArtwork troca 100x100 por 600x600 e não toca outras URLs", () => {
    expect(upscaleItunesArtwork("https://x/100x100bb.jpg")).toBe("https://x/600x600bb.jpg");
    expect(upscaleItunesArtwork("https://static.tvmaze.com/a.jpg")).toBe("https://static.tvmaze.com/a.jpg");
  });

  it("isPlaceholderPoster só reconhece o picsum", () => {
    expect(isPlaceholderPoster("https://picsum.photos/seed/cineverse-duna/500/750")).toBe(true);
    expect(isPlaceholderPoster("https://is1-ssl.mzstatic.com/image/600x600bb.jpg")).toBe(false);
    expect(isPlaceholderPoster(null)).toBe(false);
    expect(isPlaceholderPoster(undefined)).toBe(false);
  });
});

describe("posters.service — fetchMoviePoster (iTunes, sem chave)", () => {
  beforeEach(() => {
    __clearPosterCache();
    delete process.env.DISABLE_POSTER_ENRICHMENT;
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.DISABLE_POSTER_ENRICHMENT;
  });

  it("acha o título exato e devolve a capa em 600px", async () => {
    const fetchMock = vi.fn(async () => jsonResponse(ITUNES_DUNA));
    vi.stubGlobal("fetch", fetchMock);
    const poster = await fetchMoviePoster("Duna: Parte Dois", 2024);
    expect(poster).toBe("https://is1-ssl.mzstatic.com/image/thumb/Video115/v4/aa/bb/600x600bb.jpg");
    expect(String(fetchMock.mock.calls[0][0])).toContain("itunes.apple.com/search");
    expect(String(fetchMock.mock.calls[0][0])).toContain("media=movie");
  });

  it("ignora resultado com ano muito diferente do filme", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse(ITUNES_DUNA)));
    expect(await fetchMoviePoster("Duna: Parte Dois", 1990)).toBeNull();
  });

  it("devolve null quando nenhum resultado casa com o título", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({ resultCount: 1, results: [{ trackName: "Outro Filme", artworkUrl100: "https://x/100x100bb.jpg", releaseDate: "2024-01-01T00:00:00Z" }] })));
    expect(await fetchMoviePoster("Duna: Parte Dois", 2024)).toBeNull();
  });

  it("nunca lança exceção: falha de rede vira null", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("rede caiu"); }));
    await expect(fetchMoviePoster("Duna: Parte Dois", 2024)).resolves.toBeNull();
  });

  it("usa o cache: o mesmo título só busca uma vez", async () => {
    const fetchMock = vi.fn(async () => jsonResponse(ITUNES_DUNA));
    vi.stubGlobal("fetch", fetchMock);
    await fetchMoviePoster("Duna: Parte Dois", 2024);
    await fetchMoviePoster("Duna: Parte Dois", 2024);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe("posters.service — fetchSeriesPoster (TVmaze, sem chave)", () => {
  beforeEach(() => {
    __clearPosterCache();
    delete process.env.DISABLE_POSTER_ENRICHMENT;
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.DISABLE_POSTER_ENRICHMENT;
  });

  it("acha a série e devolve a imagem original", async () => {
    const fetchMock = vi.fn(async () => jsonResponse(TVMAZE_BREAKING_BAD));
    vi.stubGlobal("fetch", fetchMock);
    const poster = await fetchSeriesPoster("Breaking Bad");
    expect(poster).toBe("https://static.tvmaze.com/uploads/images/original_untouched/1/100.jpg");
    expect(String(fetchMock.mock.calls[0][0])).toContain("api.tvmaze.com/search/shows");
  });

  it("usa o apelido 'Round 6' -> 'Squid Game' na busca", async () => {
    const fetchMock = vi.fn(async () => jsonResponse(TVMAZE_SQUID_GAME));
    vi.stubGlobal("fetch", fetchMock);
    const poster = await fetchSeriesPoster("Round 6");
    expect(poster).toBe("https://static.tvmaze.com/uploads/images/original_untouched/2/200.jpg");
    expect(String(fetchMock.mock.calls[0][0])).toContain("Squid+Game");
  });

  it("nunca lança exceção: falha de rede vira null", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("rede caiu"); }));
    await expect(fetchSeriesPoster("Breaking Bad")).resolves.toBeNull();
  });
});

describe("posters.service — withRealPoster / withRealPosters", () => {
  beforeEach(() => {
    __clearPosterCache();
    delete process.env.DISABLE_POSTER_ENRICHMENT;
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.DISABLE_POSTER_ENRICHMENT;
  });

  it("troca o placeholder pelo pôster real e mantém os outros campos", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse(ITUNES_DUNA)));
    const out = await withRealPoster(
      { title: "Duna: Parte Dois", posterUrl: "https://picsum.photos/seed/cineverse-duna-parte-dois/500/750", releaseYear: 2024 },
      "movie",
    );
    expect(out.posterUrl).toBe("https://is1-ssl.mzstatic.com/image/thumb/Video115/v4/aa/bb/600x600bb.jpg");
    expect(out.title).toBe("Duna: Parte Dois");
  });

  it("não toca pôster que já é real", async () => {
    const fetchMock = vi.fn(async () => jsonResponse(ITUNES_DUNA));
    vi.stubGlobal("fetch", fetchMock);
    const real = "https://image.tmdb.org/t/p/w500/abc.jpg";
    const out = await withRealPoster({ title: "Duna: Parte Dois", posterUrl: real, releaseYear: 2024 }, "movie");
    expect(out.posterUrl).toBe(real);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("mantém o placeholder quando a busca não acha nada", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({ resultCount: 0, results: [] })));
    const placeholder = "https://picsum.photos/seed/cineverse-x/500/750";
    const out = await withRealPoster({ title: "Filme Que Não Existe", posterUrl: placeholder, releaseYear: 2024 }, "movie");
    expect(out.posterUrl).toBe(placeholder);
  });

  it("com DISABLE_POSTER_ENRICHMENT=true não busca nada", async () => {
    process.env.DISABLE_POSTER_ENRICHMENT = "true";
    expect(isPosterEnrichmentEnabled()).toBe(false);
    const fetchMock = vi.fn(async () => jsonResponse(ITUNES_DUNA));
    vi.stubGlobal("fetch", fetchMock);
    const out = await withRealPosters(
      [{ title: "Duna: Parte Dois", posterUrl: "https://picsum.photos/seed/cineverse-duna-parte-dois/500/750", releaseYear: 2024 }],
      "movie",
    );
    expect(out[0].posterUrl).toContain("picsum.photos");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
