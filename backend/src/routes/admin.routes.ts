import { Router } from "express";
import { getStore } from "../lib/store";
import { publicUser } from "../lib/types";
import { requireAuth, requireAdmin, type AuthRequest } from "../middleware/auth";

const router = Router();
router.use(requireAuth, requireAdmin);

router.get("/stats", async (_req, res, next) => {
  try {
    const store = await getStore();
    const [users, movies, series] = await Promise.all([store.users.list(), store.movies.list(), store.series.list()]);
    let reviews = 0;
    let favorites = 0;
    for (const u of users) {
      reviews += (await store.reviews.listByUser(u.id)).length;
      favorites += (await store.favorites.listByUser(u.id)).length;
    }
    const topRated = [...movies].sort((a, b) => b.averageRating - a.averageRating).slice(0, 5);
    res.json({ users: users.length, movies: movies.length, series: series.length, reviews, favorites, topRated });
  } catch (err) { next(err); }
});

router.get("/users", async (_req, res, next) => {
  try {
    const store = await getStore();
    res.json((await store.users.list()).map(publicUser));
  } catch (err) { next(err); }
});

router.get("/users/:id/reviews", async (req, res, next) => {
  try {
    const store = await getStore();
    res.json(await store.reviews.listByUser((req.params.id as string)));
  } catch (err) { next(err); }
});

export default router;
