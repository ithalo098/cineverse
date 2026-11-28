import { Router } from "express";
import type { Request } from "express";
import { getStore } from "../lib/store";
import { applyMovieFilters, paginate } from "../services/catalog.service";
import { movieSchema, parseBody, seriesSchema } from "../lib/validation";
import { AppError } from "../lib/errors";
import { requireAuth, requireAdmin, type AuthRequest } from "../middleware/auth";
import { isTmdbConfigured, fetchPopularMovies, fetchTopRatedMovies } from "../services/tmdb.service";
import { withRealPoster, withRealPosters } from "../services/posters.service";

const router = Router();

function first(value: unknown): string | undefined {
  if (typeof value === "string") return value;
  if (Array.isArray(value) && typeof value[0] === "string") return value[0];
  return undefined;
}

function queryFilters(req: Request) {
  const q = req.query;
  return {
    q: first(q.q),
    genre: first(q.genre),
    year: first(q.year) ? Number(first(q.year)) : undefined,
    rating: first(q.rating),
    minRating: first(q.minRating) ? Number(first(q.minRating)) : undefined,
    sort: (first(q.sort) as "title" | "popularity" | "release" | "rating" | undefined) ?? "popularity",
    page: first(q.page) ? Number(first(q.page)) : 1,
    limit: first(q.limit) ? Number(first(q.limit)) : 20,
  };
}

router.get("/movies", async (req, res, next) => {
  try {
    const store = await getStore();
    const f = queryFilters(req);
    const filtered = applyMovieFilters(await store.movies.list(), f);
    const page = paginate(filtered, f.page, f.limit);
    page.data = await withRealPosters(page.data, "movie");
    res.json(page);
  } catch (err) { next(err); }
});

router.get("/movies/popular", async (_req, res, next) => {
  try {
    if (isTmdbConfigured()) {
      const results = await fetchPopularMovies();
      res.json({ data: results, source: "tmdb" });
      return;
    }
    const store = await getStore();
    const movies = (await store.movies.list()).sort((a, b) => b.popularity - a.popularity);
    res.json({ data: await withRealPosters(movies.slice(0, 10), "movie"), source: "local" });
  } catch (err) { next(err); }
});

router.get("/movies/top-rated", async (_req, res, next) => {
  try {
    if (isTmdbConfigured()) {
      const results = await fetchTopRatedMovies();
      res.json({ data: results, source: "tmdb" });
      return;
    }
    const store = await getStore();
    const movies = (await store.movies.list()).sort((a, b) => b.averageRating - a.averageRating || b.popularity - a.popularity);
    res.json({ data: await withRealPosters(movies.slice(0, 10), "movie"), source: "local" });
  } catch (err) { next(err); }
});

router.get("/movies/:id", async (req, res, next) => {
  try {
    const store = await getStore();
    const movie = await store.movies.findById((req.params.id as string));
    if (!movie) throw new AppError(404, "Filme não encontrado.");
    const similar = (await store.movies.list())
      .filter((m) => m.id !== movie.id && m.genres.some((g) => movie.genres.includes(g)))
      .sort((a, b) => b.popularity - a.popularity)
      .slice(0, 6);
    res.json({ ...(await withRealPoster(movie, "movie")), similar: await withRealPosters(similar, "movie") });
  } catch (err) { next(err); }
});

router.post("/movies", requireAuth, requireAdmin, async (req: AuthRequest, res, next) => {
  try {
    const data = parseBody(movieSchema, req.body);
    const store = await getStore();
    const movie = await store.movies.create(data);
    res.status(201).json(movie);
  } catch (err) { next(err); }
});

router.put("/movies/:id", requireAuth, requireAdmin, async (req: AuthRequest, res, next) => {
  try {
    const data = parseBody(movieSchema.partial(), req.body);
    const store = await getStore();
    const movie = await store.movies.update((req.params.id as string), data);
    res.json(movie);
  } catch (err) { next(err); }
});

router.delete("/movies/:id", requireAuth, requireAdmin, async (req: AuthRequest, res, next) => {
  try {
    const store = await getStore();
    const movie = await store.movies.findById((req.params.id as string));
    if (!movie) throw new AppError(404, "Filme não encontrado.");
    await store.movies.delete((req.params.id as string));
    res.json({ ok: true });
  } catch (err) { next(err); }
});

/* ---- Séries ---- */

router.get("/series", async (req, res, next) => {
  try {
    const store = await getStore();
    const f = queryFilters(req);
    const all = await store.series.list();
    let result = [...all];
    if (f.q) {
      const q = f.q.toLowerCase();
      result = result.filter((s) => s.title.toLowerCase().includes(q) || (s.creator ?? "").toLowerCase().includes(q) || s.cast.some((c) => c.toLowerCase().includes(q)));
    }
    if (f.genre) result = result.filter((s) => s.genres.some((g) => g.toLowerCase() === f.genre!.toLowerCase()));
    if (f.year) result = result.filter((s) => s.startYear === f.year);
    if (f.rating) result = result.filter((s) => s.rating === f.rating);
    if (f.sort === "title") result.sort((a, b) => a.title.localeCompare(b.title, "pt-BR"));
    else if (f.sort === "rating") result.sort((a, b) => b.averageRating - a.averageRating);
    else if (f.sort === "release") result.sort((a, b) => (b.startYear ?? 0) - (a.startYear ?? 0));
    else result.sort((a, b) => b.popularity - a.popularity);
    const page = paginate(result, f.page, f.limit);
    page.data = await withRealPosters(page.data, "series");
    res.json(page);
  } catch (err) { next(err); }
});

router.get("/series/:id", async (req, res, next) => {
  try {
    const store = await getStore();
    const serie = await store.series.findById((req.params.id as string), true);
    if (!serie) throw new AppError(404, "Série não encontrada.");
    const similar = (await store.series.list())
      .filter((s) => s.id !== serie.id && s.genres.some((g) => serie.genres.includes(g)))
      .sort((a, b) => b.popularity - a.popularity)
      .slice(0, 6);
    res.json({ ...(await withRealPoster(serie, "series")), similar: await withRealPosters(similar, "series") });
  } catch (err) { next(err); }
});

router.post("/series", requireAuth, requireAdmin, async (req: AuthRequest, res, next) => {
  try {
    const data = parseBody(seriesSchema, req.body);
    const store = await getStore();
    const serie = await store.series.create(data);
    res.status(201).json(serie);
  } catch (err) { next(err); }
});

router.put("/series/:id", requireAuth, requireAdmin, async (req: AuthRequest, res, next) => {
  try {
    const data = parseBody(seriesSchema.partial(), req.body);
    const store = await getStore();
    const serie = await store.series.update((req.params.id as string), data);
    res.json(serie);
  } catch (err) { next(err); }
});

router.delete("/series/:id", requireAuth, requireAdmin, async (req: AuthRequest, res, next) => {
  try {
    const store = await getStore();
    const serie = await store.series.findById((req.params.id as string));
    if (!serie) throw new AppError(404, "Série não encontrada.");
    await store.series.delete((req.params.id as string));
    res.json({ ok: true });
  } catch (err) { next(err); }
});

router.get("/genres", async (_req, res, next) => {
  try {
    const store = await getStore();
    res.json(await store.genres.list());
  } catch (err) { next(err); }
});

export default router;
