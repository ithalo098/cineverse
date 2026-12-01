import { env } from "../config/env";

/**
 * Camada de serviço da TMDB — isolada, com timeout e sem expor a chave no
 * frontend. Sem TMDB_API_KEY, o catálogo usa o banco local (seed).
 * Nos testes, esta camada é mockada (MSW) — nunca depende da TMDB real.
 */
export interface TmdbMovieSummary {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  genre_ids: number[];
}

const TIMEOUT_MS = 5000;

async function tmdbFetch<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  if (!env.tmdbApiKey) throw new Error("TMDB_API_KEY não configurada.");
  const url = new URL(`${env.tmdbBaseUrl}${path}`);
  url.searchParams.set("api_key", env.tmdbApiKey);
  url.searchParams.set("language", "pt-BR");
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url.toString(), { signal: controller.signal });
    if (!res.ok) throw new Error(`TMDB respondeu com status ${res.status}.`);
    return (await res.json()) as T;
  } catch (err) {
    if ((err as Error).name === "AbortError") throw new Error("Tempo limite ao consultar a TMDB.", { cause: err });
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export function isTmdbConfigured(): boolean {
  return Boolean(env.tmdbApiKey);
}

export function tmdbImageUrl(path: string | null, size: "w500" | "original" = "w500"): string | null {
  if (!path) return null;
  return `https://image.tmdb.org/t/p/${size}${path}`;
}

export async function fetchPopularMovies(page = 1): Promise<TmdbMovieSummary[]> {
  const data = await tmdbFetch<{ results: TmdbMovieSummary[] }>("/movie/popular", { page: String(page) });
  return data.results;
}

export async function fetchTopRatedMovies(page = 1): Promise<TmdbMovieSummary[]> {
  const data = await tmdbFetch<{ results: TmdbMovieSummary[] }>("/movie/top_rated", { page: String(page) });
  return data.results;
}

export async function fetchPopularSeries(page = 1): Promise<unknown[]> {
  const data = await tmdbFetch<{ results: unknown[] }>("/tv/popular", { page: String(page) });
  return data.results;
}

export async function fetchMovieDetails(tmdbId: number): Promise<unknown> {
  return tmdbFetch(`/movie/${tmdbId}`, { append_to_response: "credits,videos,similar" });
}
