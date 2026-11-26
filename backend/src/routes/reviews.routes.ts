import { Router } from "express";
import { getStore } from "../lib/store";
import { reviewSchema, parseBody } from "../lib/validation";
import { AppError } from "../lib/errors";
import { requireAuth, type AuthRequest } from "../middleware/auth";

const router = Router();

router.get("/movies/:movieId/reviews", async (req, res, next) => {
  try {
    const store = await getStore();
    res.json(await store.reviews.listByMovie((req.params.movieId as string)));
  } catch (err) { next(err); }
});

router.get("/series/:seriesId/reviews", async (req, res, next) => {
  try {
    const store = await getStore();
    res.json(await store.reviews.listBySeries((req.params.seriesId as string)));
  } catch (err) { next(err); }
});

router.get("/reviews/mine", requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const store = await getStore();
    res.json(await store.reviews.listByUser(req.user!.id));
  } catch (err) { next(err); }
});

router.post("/movies/:movieId/reviews", requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const data = parseBody(reviewSchema, req.body);
    const store = await getStore();
    const movie = await store.movies.findById((req.params.movieId as string));
    if (!movie) throw new AppError(404, "Filme não encontrado.");
    const review = await store.reviews.upsert(req.user!.id, (req.params.movieId as string), null, data.rating, data.comment ?? null);
    await store.reviews.recomputeAverages((req.params.movieId as string), null);
    res.status(201).json(review);
  } catch (err) { next(err); }
});

router.post("/series/:seriesId/reviews", requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const data = parseBody(reviewSchema, req.body);
    const store = await getStore();
    const serie = await store.series.findById((req.params.seriesId as string));
    if (!serie) throw new AppError(404, "Série não encontrada.");
    const review = await store.reviews.upsert(req.user!.id, null, (req.params.seriesId as string), data.rating, data.comment ?? null);
    await store.reviews.recomputeAverages(null, (req.params.seriesId as string));
    res.status(201).json(review);
  } catch (err) { next(err); }
});

router.delete("/reviews/:id", requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const store = await getStore();
    const own = (await store.reviews.listByUser(req.user!.id)).find((r) => r.id === (req.params.id as string));
    // Usuário comum exclui só a própria avaliação; admin pode moderar qualquer uma.
    const deleted = own
      ? await store.reviews.delete((req.params.id as string), req.user!.id)
      : req.user!.role === "ADMIN"
        ? await store.reviews.deleteAny((req.params.id as string))
        : false;
    if (!deleted) throw new AppError(404, "Avaliação não encontrada.");
    if (own) await store.reviews.recomputeAverages(own.movieId ?? null, own.seriesId ?? null);
    res.json({ ok: true });
  } catch (err) { next(err); }
});

export default router;
