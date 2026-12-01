/**
 * Pôsteres reais sem chave de API — iTunes Search (filmes) e TVmaze (séries).
 *
 * Por que existe: o catálogo do seed usa imagens genéricas (picsum) e a TMDB
 * exige conta + chave. Estas duas APIs são públicas, gratuitas e não pedem
 * cadastro nem chave — então o catálogo mostra as capas de verdade sem nenhum
 * passo extra de quem roda o projeto.
 *
 * Regras desta camada (não quebrar):
 * - Nunca derruba a resposta: qualquer falha de rede, timeout ou título sem
 *   correspondência devolve `null` e o chamador mantém o pôster atual.
 * - Só substitui pôster placeholder (picsum). Pôster real ou enviado pelo
 *   admin nunca é tocado.
 * - Cache em memória por título: cada título é buscado uma só vez por
 *   execução do servidor (inclusive o `null`, para não repetir busca falha).
 * - Desligável com `DISABLE_POSTER_ENRICHMENT=true` (usado nos testes e no
 *   E2E, para nunca depender de internet). Nunca depende de internet nos
 *   testes — o fetch é mockado.
 * - Sem IPTV, sem streaming: só metadados e capas oficiais destas APIs.
 */
const ITUNES_SEARCH_URL = "https://itunes.apple.com/search";
const TVMAZE_SEARCH_URL = "https://api.tvmaze.com/search/shows";
const TIMEOUT_MS = 4000;

/** Título do seed -> título como a TVmaze conhece (só quando diferem). */
const SERIES_TITLE_ALIASES: Record<string, string> = {
  "round 6": "Squid Game",
};

const cache = new Map<string, string | null>();

export function isPosterEnrichmentEnabled(): boolean {
  return process.env.DISABLE_POSTER_ENRICHMENT !== "true";
}

export function isPlaceholderPoster(url: string | null | undefined): boolean {
  return !!url && url.includes("picsum.photos");
}

/** "O Senhor dos Anéis: A Sociedade do Anel" -> "o senhor dos aneis a sociedade do anel". */
export function normalizeTitle(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

/** iTunes devolve a capa em 100x100; trocar o sufixo entrega 600x600. */
export function upscaleItunesArtwork(url: string): string {
  return url.replace(/100x100bb\.jpg$/, "600x600bb.jpg");
}

async function fetchJson<T>(url: string): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`Resposta com status ${res.status}.`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

function titleMatches(candidate: string, wanted: string): boolean {
  if (!candidate || !wanted) return false;
  return candidate === wanted || candidate.startsWith(wanted) || wanted.startsWith(candidate);
}

interface ItunesResult {
  trackName?: string;
  artworkUrl100?: string;
  releaseDate?: string;
}
interface ItunesResponse {
  resultCount: number;
  results: ItunesResult[];
}

export async function fetchMoviePoster(title: string, releaseYear?: number | null): Promise<string | null> {
  const key = `movie:${normalizeTitle(title)}`;
  if (cache.has(key)) return cache.get(key) ?? null;
  let poster: string | null = null;
  try {
    const url = new URL(ITUNES_SEARCH_URL);
    url.searchParams.set("term", title);
    url.searchParams.set("media", "movie");
    url.searchParams.set("entity", "movie");
    url.searchParams.set("limit", "5");
    url.searchParams.set("country", "BR");
    url.searchParams.set("lang", "pt_br");
    const data = await fetchJson<ItunesResponse>(url.toString());
    const wanted = normalizeTitle(title);
    const match = (data.results ?? []).find((r) => {
      if (!r.artworkUrl100) return false;
      if (!titleMatches(normalizeTitle(r.trackName ?? ""), wanted)) return false;
      if (releaseYear && r.releaseDate) {
        const year = new Date(r.releaseDate).getFullYear();
        if (Number.isNaN(year) || Math.abs(year - releaseYear) > 1) return false;
      }
      return true;
    });
    if (match?.artworkUrl100) poster = upscaleItunesArtwork(match.artworkUrl100);
  } catch {
    poster = null;
  }
  cache.set(key, poster);
  return poster;
}

interface TvmazeShow {
  name?: string;
  image?: { medium?: string; original?: string } | null;
}
type TvmazeResponse = { show: TvmazeShow }[];

export async function fetchSeriesPoster(title: string): Promise<string | null> {
  const key = `series:${normalizeTitle(title)}`;
  if (cache.has(key)) return cache.get(key) ?? null;
  // Sem inicializar: o try atribui sempre e o catch atribui null — o valor inicial nunca seria lido.
  let poster: string | null;
  try {
    const searchTitle = SERIES_TITLE_ALIASES[normalizeTitle(title)] ?? title;
    const url = new URL(TVMAZE_SEARCH_URL);
    url.searchParams.set("q", searchTitle);
    const data = await fetchJson<TvmazeResponse>(url.toString());
    const wanted = normalizeTitle(searchTitle);
    const match = (data ?? []).find(
      (entry) => entry.show?.image && titleMatches(normalizeTitle(entry.show?.name ?? ""), wanted),
    );
    poster = match?.show?.image?.original ?? match?.show?.image?.medium ?? null;
  } catch {
    poster = null;
  }
  cache.set(key, poster);
  return poster;
}

export interface PosterItem {
  title: string;
  posterUrl?: string | null;
  releaseYear?: number | null;
  startYear?: number | null;
}

/**
 * Devolve o item com o pôster real quando o atual é placeholder.
 * Nunca lança exceção e nunca altera item sem pôster placeholder.
 */
export async function withRealPoster<T extends PosterItem>(item: T, kind: "movie" | "series"): Promise<T> {
  if (!isPosterEnrichmentEnabled()) return item;
  if (!isPlaceholderPoster(item.posterUrl)) return item;
  const real =
    kind === "movie"
      ? await fetchMoviePoster(item.title, item.releaseYear ?? null)
      : await fetchSeriesPoster(item.title);
  return real ? { ...item, posterUrl: real } : item;
}

export async function withRealPosters<T extends PosterItem>(items: T[], kind: "movie" | "series"): Promise<T[]> {
  return Promise.all(items.map((item) => withRealPoster(item, kind)));
}

/** Só para testes: limpa o cache entre casos. */
export function __clearPosterCache(): void {
  cache.clear();
}
