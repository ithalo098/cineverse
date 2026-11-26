import { Router } from "express";
import { getStore } from "../lib/store";
import { favoriteSchema, parseBody, watchlistSchema } from "../lib/validation";
import { AppError } from "../lib/errors";
import { requireAuth, type AuthRequest } from "../middleware/auth";

const router = Router();

async function resolveTitle(store: Awaited<ReturnType<typeof getStore>>, movieId?: string | null, seriesId?: string | null) {
  if (movieId) {
    const movie = await store.movies.findById(movieId);
    if (!movie) throw new AppError(404, "Filme não encontrado.");
    return { movie, series: null };
  }
  const series = await store.series.findById(seriesId!);
  if (!series) throw new AppError(404, "Série não encontrada.");
  return { movie: null, series };
}

router.get("/favorites", requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const store = await getStore();
    const favs = await store.favorites.listByUser(req.user!.id);
    const items = [];
    for (const f of favs) {
      if (f.movieId) { const movie = await store.movies.findById(f.movieId); if (movie) items.push({ ...f, type: "movie", movie }); }
      if (f.seriesId) { const series = await store.series.findById(f.seriesId); if (series) items.push({ ...f, type: "series", series }); }
    }
    res.json(items);
  } catch (err) { next(err); }
});

router.post("/favorites", requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const data = parseBody(favoriteSchema, req.body);
    const store = await getStore();
    await resolveTitle(store, data.movieId, data.seriesId);
    if (await store.favorites.exists(req.user!.id, data.movieId ?? null, data.seriesId ?? null)) {
      throw new AppError(409, "Este título já está nos favoritos.");
    }
    const fav = await store.favorites.add(req.user!.id, data.movieId ?? null, data.seriesId ?? null);
    res.status(201).json(fav);
  } catch (err) { next(err); }
});

router.delete("/favorites", requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const data = parseBody(favoriteSchema, req.query);
    const store = await getStore();
    const removed = await store.favorites.remove(req.user!.id, data.movieId ?? null, data.seriesId ?? null);
    if (!removed) throw new AppError(404, "Favorito não encontrado.");
    res.json({ ok: true });
  } catch (err) { next(err); }
});

/* ---- Lista para assistir ---- */

router.get("/watchlist", requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const store = await getStore();
    const list = await store.watchlist.listByUser(req.user!.id);
    const items = [];
    for (const w of list) {
      if (w.movieId) { const movie = await store.movies.findById(w.movieId); if (movie) items.push({ ...w, type: "movie", movie }); }
      if (w.seriesId) { const series = await store.series.findById(w.seriesId); if (series) items.push({ ...w, type: "series", series }); }
    }
    res.json(items);
  } catch (err) { next(err); }
});

router.post("/watchlist", requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const data = parseBody(watchlistSchema, req.body);
    const store = await getStore();
    await resolveTitle(store, data.movieId, data.seriesId);
    const list = await store.watchlist.listByUser(req.user!.id);
    const dup = list.some((w) => (w.movieId ?? null) === (data.movieId ?? null) && (w.seriesId ?? null) === (data.seriesId ?? null));
    if (dup) throw new AppError(409, "Este título já está na sua lista.");
    const item = await store.watchlist.add(req.user!.id, data.movieId ?? null, data.seriesId ?? null);
    res.status(201).json(item);
  } catch (err) { next(err); }
});

router.patch("/watchlist/watched", requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const data = parseBody(watchlistSchema, req.body);
    const watched = req.body?.watched === true;
    const store = await getStore();
    const item = await store.watchlist.setWatched(req.user!.id, data.movieId ?? null, data.seriesId ?? null, watched);
    if (!item) throw new AppError(404, "Item não encontrado na lista.");
    res.json(item);
  } catch (err) { next(err); }
});

router.delete("/watchlist", requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const data = parseBody(watchlistSchema, req.query);
    const store = await getStore();
    const removed = await store.watchlist.remove(req.user!.id, data.movieId ?? null, data.seriesId ?? null);
    if (!removed) throw new AppError(404, "Item não encontrado na lista.");
    res.json({ ok: true });
  } catch (err) { next(err); }
});

export default router;
