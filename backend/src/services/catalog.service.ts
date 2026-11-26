/** Regras de negócio puras (sem I/O) — testadas em tests/unit. */

/** Média de avaliações (1 casa decimal) e contagem. */
export function computeAverage(ratings: number[]): { average: number; count: number } {
  if (ratings.length === 0) return { average: 0, count: 0 };
  const avg = ratings.reduce((a, b) => a + b, 0) / ratings.length;
  return { average: Math.round(avg * 10) / 10, count: ratings.length };
}

export function isValidRating(rating: unknown): rating is number {
  return typeof rating === "number" && Number.isInteger(rating) && rating >= 1 && rating <= 10;
}

/** Uma avaliação por usuário por título: atualizar em vez de duplicar. */
export function upsertReview<T extends { userId: string; movieId?: string | null; seriesId?: string | null }>(
  existing: T[],
  review: T,
): T[] {
  const idx = existing.findIndex(
    (r) => r.userId === review.userId && (r.movieId ?? null) === (review.movieId ?? null) && (r.seriesId ?? null) === (review.seriesId ?? null),
  );
  if (idx >= 0) {
    const next = [...existing];
    next[idx] = review;
    return next;
  }
  return [...existing, review];
}

export function isDuplicateFavorite(
  favorites: { userId: string; movieId?: string | null; seriesId?: string | null }[],
  userId: string,
  movieId?: string | null,
  seriesId?: string | null,
): boolean {
  return favorites.some(
    (f) => f.userId === userId && (f.movieId ?? null) === (movieId ?? null) && (f.seriesId ?? null) === (seriesId ?? null),
  );
}

/** Paginação: page 1-based, limit limitado a 1..100. */
export function paginate<T>(items: T[], page: number, limit: number): { data: T[]; total: number; page: number; limit: number; totalPages: number } {
  const safePage = Math.max(1, Math.floor(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Math.floor(limit) || 20));
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / safeLimit));
  const start = (safePage - 1) * safeLimit;
  return { data: items.slice(start, start + safeLimit), total, page: safePage, limit: safeLimit, totalPages };
}

export interface SearchFilters {
  q?: string;
  genre?: string;
  year?: number;
  rating?: string;
  minRating?: number;
  sort?: "title" | "popularity" | "release" | "rating";
}

export function applyMovieFilters<T extends { title: string; director?: string | null; cast: string[]; genres: string[]; releaseYear?: number | null; rating?: string | null; averageRating: number; popularity: number }>(
  movies: T[],
  filters: SearchFilters,
): T[] {
  let result = [...movies];
  if (filters.q) {
    const q = filters.q.toLowerCase();
    result = result.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        (m.director ?? "").toLowerCase().includes(q) ||
        m.cast.some((c) => c.toLowerCase().includes(q)),
    );
  }
  if (filters.genre) result = result.filter((m) => m.genres.some((g) => g.toLowerCase() === filters.genre!.toLowerCase()));
  if (filters.year) result = result.filter((m) => m.releaseYear === filters.year);
  if (filters.rating) result = result.filter((m) => m.rating === filters.rating);
  if (filters.minRating) result = result.filter((m) => m.averageRating >= filters.minRating!);
  switch (filters.sort) {
    case "title": result.sort((a, b) => a.title.localeCompare(b.title, "pt-BR")); break;
    case "release": result.sort((a, b) => (b.releaseYear ?? 0) - (a.releaseYear ?? 0)); break;
    case "rating": result.sort((a, b) => b.averageRating - a.averageRating); break;
    case "popularity":
    default: result.sort((a, b) => b.popularity - a.popularity); break;
  }
  return result;
}

/** Recomendações: mesmo gênero, melhor avaliados, sem os já vistos. */
export function recommend<T extends { id: string; genres: string[]; averageRating: number; popularity: number }>(
  items: T[],
  seenIds: Set<string>,
  preferredGenres: string[],
  limit = 10,
): T[] {
  const unseen = items.filter((i) => !seenIds.has(i.id));
  const scored = unseen.map((i) => ({
    item: i,
    score: i.genres.filter((g) => preferredGenres.includes(g)).length * 2 + i.averageRating / 10 + i.popularity / 100,
  }));
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.item);
}
