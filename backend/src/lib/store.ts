import { PrismaClient } from "@prisma/client";
import { env } from "../config/env";
import { SEED_MOVIES, SEED_SERIES, SEED_GENRES, SEED_USERS, posterUrl, backdropUrl } from "./seed-data";
import { hashPassword } from "./password";
import type { Favorite, Movie, Review, Season, Series, SessionRecord, TokenRecord, User, WatchlistItem } from "./types";

/** Camada de dados: mesma interface para PostgreSQL (Prisma) e para o modo
 *  demonstração em memória (USE_MEMORY_DB=true). O modo em memória existe
 *  apenas para desenvolvimento local sem Postgres; em produção use Postgres. */

export interface CreateUserInput { name: string; email: string; passwordHash: string; role?: "USER" | "ADMIN"; }
export interface CreateMovieInput { title: string; originalTitle?: string | null; synopsis?: string | null; posterUrl?: string | null; backdropUrl?: string | null; trailerUrl?: string | null; releaseYear?: number | null; durationMin?: number | null; rating?: string | null; director?: string | null; cast?: string[]; genres?: string[]; popularity?: number; }
export interface CreateSeriesInput { title: string; synopsis?: string | null; posterUrl?: string | null; backdropUrl?: string | null; trailerUrl?: string | null; startYear?: number | null; endYear?: number | null; rating?: string | null; creator?: string | null; cast?: string[]; genres?: string[]; popularity?: number; }

export interface DataStore {
  users: {
    findByEmail(email: string): Promise<User | null>;
    findById(id: string): Promise<User | null>;
    create(input: CreateUserInput): Promise<User>;
    update(id: string, patch: Partial<Pick<User, "name" | "avatarUrl" | "passwordHash" | "emailVerified">>): Promise<User>;
    list(): Promise<User[]>;
  };
  movies: {
    list(): Promise<Movie[]>;
    findById(id: string): Promise<Movie | null>;
    create(input: CreateMovieInput): Promise<Movie>;
    update(id: string, patch: Partial<CreateMovieInput>): Promise<Movie>;
    delete(id: string): Promise<void>;
  };
  series: {
    list(): Promise<Series[]>;
    findById(id: string, withSeasons?: boolean): Promise<Series | null>;
    create(input: CreateSeriesInput): Promise<Series>;
    update(id: string, patch: Partial<CreateSeriesInput>): Promise<Series>;
    delete(id: string): Promise<void>;
  };
  genres: { list(): Promise<string[]> };
  favorites: {
    listByUser(userId: string): Promise<Favorite[]>;
    exists(userId: string, movieId?: string | null, seriesId?: string | null): Promise<boolean>;
    add(userId: string, movieId?: string | null, seriesId?: string | null): Promise<Favorite>;
    remove(userId: string, movieId?: string | null, seriesId?: string | null): Promise<boolean>;
  };
  watchlist: {
    listByUser(userId: string): Promise<WatchlistItem[]>;
    add(userId: string, movieId?: string | null, seriesId?: string | null): Promise<WatchlistItem>;
    remove(userId: string, movieId?: string | null, seriesId?: string | null): Promise<boolean>;
    setWatched(userId: string, movieId: string | null, seriesId: string | null, watched: boolean): Promise<WatchlistItem | null>;
  };
  reviews: {
    listByMovie(movieId: string): Promise<Review[]>;
    listBySeries(seriesId: string): Promise<Review[]>;
    listByUser(userId: string): Promise<Review[]>;
    findByUserAndTitle(userId: string, movieId?: string | null, seriesId?: string | null): Promise<Review | null>;
    upsert(userId: string, movieId: string | null, seriesId: string | null, rating: number, comment?: string | null): Promise<Review>;
    delete(id: string, userId: string): Promise<boolean>;
    deleteAny(id: string): Promise<boolean>;
    recomputeAverages(movieId?: string | null, seriesId?: string | null): Promise<void>;
  };
  sessions: {
    create(userId: string, tokenHash: string, expiresAt: Date, ipAddress?: string | null, userAgent?: string | null): Promise<SessionRecord>;
    deleteByTokenHash(tokenHash: string): Promise<void>;
    deleteAllForUser(userId: string): Promise<void>;
  };
  resetTokens: {
    create(userId: string, tokenHash: string, expiresAt: Date): Promise<TokenRecord>;
    findValid(tokenHash: string): Promise<TokenRecord | null>;
    markUsed(id: string): Promise<void>;
  };
  ping(): Promise<boolean>;
}

let counter = 0;
function newId(prefix: string): string {
  counter += 1;
  return `${prefix}_${Date.now().toString(36)}${counter.toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

/* ------------------------- Implementação em memória ------------------------- */

class MemoryStore implements DataStore {
  private usersMap = new Map<string, User>();
  private moviesMap = new Map<string, Movie>();
  private seriesMap = new Map<string, Series>();
  private favoritesList: Favorite[] = [];
  private watchlistList: WatchlistItem[] = [];
  private reviewsList: Review[] = [];
  private sessionsList: SessionRecord[] = [];
  private resetTokensList: TokenRecord[] = [];
  seeded = false;

  async seed(): Promise<void> {
    if (this.seeded) return;
    this.seeded = true;
    for (const u of SEED_USERS) {
      const user: User = { id: newId("user"), name: u.name, email: u.email, passwordHash: await hashPassword(u.password), role: u.role, emailVerified: true, avatarUrl: null, createdAt: new Date(), updatedAt: new Date() };
      this.usersMap.set(user.id, user);
    }
    for (const m of SEED_MOVIES) {
      const movie: Movie = { id: newId("movie"), tmdbId: null, title: m.title, originalTitle: null, synopsis: m.synopsis, posterUrl: posterUrl(m.slug), backdropUrl: backdropUrl(m.slug), trailerUrl: m.trailerUrl ?? null, releaseYear: m.releaseYear, durationMin: m.durationMin, rating: m.rating, director: m.director, cast: m.cast, genres: m.genres, averageRating: 0, reviewCount: 0, popularity: m.popularity, createdAt: new Date(), updatedAt: new Date() };
      this.moviesMap.set(movie.id, movie);
    }
    for (const s of SEED_SERIES) {
      const series: Series = { id: newId("series"), tmdbId: null, title: s.title, synopsis: s.synopsis, posterUrl: posterUrl(s.slug), backdropUrl: backdropUrl(s.slug), trailerUrl: s.trailerUrl ?? null, startYear: s.startYear, endYear: s.endYear, rating: s.rating, creator: s.creator, cast: s.cast, genres: s.genres, averageRating: 0, reviewCount: 0, popularity: s.popularity, seasons: s.seasons.map((sn) => ({ id: newId("season"), number: sn.number, title: sn.title, synopsis: null, releaseYear: s.startYear, episodes: sn.episodes.map((e) => ({ id: newId("ep"), number: e.number, title: e.title, synopsis: null, durationMin: e.durationMin })) })), createdAt: new Date(), updatedAt: new Date() };
      this.seriesMap.set(series.id, series);
    }
  }

  users = {
    findByEmail: async (email: string) => [...this.usersMap.values()].find((u) => u.email.toLowerCase() === email.toLowerCase()) ?? null,
    findById: async (id: string) => this.usersMap.get(id) ?? null,
    create: async (input: CreateUserInput) => { const u: User = { id: newId("user"), ...input, role: input.role ?? "USER", emailVerified: false, avatarUrl: null, createdAt: new Date(), updatedAt: new Date() }; this.usersMap.set(u.id, u); return u; },
    update: async (id: string, patch: Partial<Pick<User, "name" | "avatarUrl" | "passwordHash" | "emailVerified">>) => { const u = this.usersMap.get(id); if (!u) throw new Error("Usuário não encontrado."); Object.assign(u, patch, { updatedAt: new Date() }); return u; },
    list: async () => [...this.usersMap.values()],
  };
  movies = {
    list: async () => [...this.moviesMap.values()],
    findById: async (id: string) => this.moviesMap.get(id) ?? null,
    create: async (input: CreateMovieInput) => { const m: Movie = { id: newId("movie"), tmdbId: null, originalTitle: null, synopsis: null, posterUrl: null, backdropUrl: null, trailerUrl: null, releaseYear: null, durationMin: null, rating: null, director: null, averageRating: 0, reviewCount: 0, popularity: 0, createdAt: new Date(), updatedAt: new Date(), ...input, cast: input.cast ?? [], genres: input.genres ?? [] }; this.moviesMap.set(m.id, m); return m; },
    update: async (id: string, patch: Partial<CreateMovieInput>) => { const m = this.moviesMap.get(id); if (!m) throw new Error("Filme não encontrado."); Object.assign(m, patch, { updatedAt: new Date() }); return m; },
    delete: async (id: string) => { this.moviesMap.delete(id); },
  };
  series = {
    list: async () => [...this.seriesMap.values()].map((s) => ({ ...s, seasons: undefined })),
    findById: async (id: string, withSeasons = false) => { const s = this.seriesMap.get(id); if (!s) return null; return withSeasons ? s : { ...s, seasons: undefined }; },
    create: async (input: CreateSeriesInput) => { const s: Series = { id: newId("series"), tmdbId: null, synopsis: null, posterUrl: null, backdropUrl: null, trailerUrl: null, startYear: null, endYear: null, rating: null, creator: null, averageRating: 0, reviewCount: 0, popularity: 0, createdAt: new Date(), updatedAt: new Date(), ...input, cast: input.cast ?? [], genres: input.genres ?? [], seasons: [] }; this.seriesMap.set(s.id, s); return s; },
    update: async (id: string, patch: Partial<CreateSeriesInput>) => { const s = this.seriesMap.get(id); if (!s) throw new Error("Série não encontrada."); Object.assign(s, patch, { updatedAt: new Date() }); return s; },
    delete: async (id: string) => { this.seriesMap.delete(id); },
  };
  genres = { list: async () => [...SEED_GENRES] };
  favorites = {
    listByUser: async (userId: string) => this.favoritesList.filter((f) => f.userId === userId),
    exists: async (userId: string, movieId?: string | null, seriesId?: string | null) => this.favoritesList.some((f) => f.userId === userId && (f.movieId ?? null) === (movieId ?? null) && (f.seriesId ?? null) === (seriesId ?? null)),
    add: async (userId: string, movieId?: string | null, seriesId?: string | null) => { const f: Favorite = { id: newId("fav"), userId, movieId: movieId ?? null, seriesId: seriesId ?? null, createdAt: new Date() }; this.favoritesList.push(f); return f; },
    remove: async (userId: string, movieId?: string | null, seriesId?: string | null) => { const i = this.favoritesList.findIndex((f) => f.userId === userId && (f.movieId ?? null) === (movieId ?? null) && (f.seriesId ?? null) === (seriesId ?? null)); if (i < 0) return false; this.favoritesList.splice(i, 1); return true; },
  };
  watchlist = {
    listByUser: async (userId: string) => this.watchlistList.filter((w) => w.userId === userId),
    add: async (userId: string, movieId?: string | null, seriesId?: string | null) => { const w: WatchlistItem = { id: newId("wl"), userId, movieId: movieId ?? null, seriesId: seriesId ?? null, watched: false, createdAt: new Date(), updatedAt: new Date() }; this.watchlistList.push(w); return w; },
    remove: async (userId: string, movieId?: string | null, seriesId?: string | null) => { const i = this.watchlistList.findIndex((w) => w.userId === userId && (w.movieId ?? null) === (movieId ?? null) && (w.seriesId ?? null) === (seriesId ?? null)); if (i < 0) return false; this.watchlistList.splice(i, 1); return true; },
    setWatched: async (userId: string, movieId: string | null, seriesId: string | null, watched: boolean) => { const w = this.watchlistList.find((x) => x.userId === userId && (x.movieId ?? null) === movieId && (x.seriesId ?? null) === seriesId); if (!w) return null; w.watched = watched; w.updatedAt = new Date(); return w; },
  };
  reviews = {
    listByMovie: async (movieId: string) => this.reviewsList.filter((r) => r.movieId === movieId),
    listBySeries: async (seriesId: string) => this.reviewsList.filter((r) => r.seriesId === seriesId),
    listByUser: async (userId: string) => this.reviewsList.filter((r) => r.userId === userId),
    findByUserAndTitle: async (userId: string, movieId?: string | null, seriesId?: string | null) => this.reviewsList.find((r) => r.userId === userId && (r.movieId ?? null) === (movieId ?? null) && (r.seriesId ?? null) === (seriesId ?? null)) ?? null,
    upsert: async (userId: string, movieId: string | null, seriesId: string | null, rating: number, comment?: string | null) => {
      const existing = this.reviewsList.find((r) => r.userId === userId && (r.movieId ?? null) === movieId && (r.seriesId ?? null) === seriesId);
      if (existing) { existing.rating = rating; existing.comment = comment ?? null; existing.updatedAt = new Date(); return existing; }
      const r: Review = { id: newId("rev"), userId, movieId, seriesId, rating, comment: comment ?? null, createdAt: new Date(), updatedAt: new Date() };
      this.reviewsList.push(r); return r;
    },
    delete: async (id: string, userId: string) => { const i = this.reviewsList.findIndex((r) => r.id === id && r.userId === userId); if (i < 0) return false; this.reviewsList.splice(i, 1); return true; },
    deleteAny: async (id: string) => { const i = this.reviewsList.findIndex((r) => r.id === id); if (i < 0) return false; this.reviewsList.splice(i, 1); return true; },
    recomputeAverages: async (movieId?: string | null, seriesId?: string | null) => {
      if (movieId) { const rs = this.reviewsList.filter((r) => r.movieId === movieId); const m = this.moviesMap.get(movieId); if (m) { m.reviewCount = rs.length; m.averageRating = rs.length ? rs.reduce((a, r) => a + r.rating, 0) / rs.length : 0; } }
      if (seriesId) { const rs = this.reviewsList.filter((r) => r.seriesId === seriesId); const s = this.seriesMap.get(seriesId); if (s) { s.reviewCount = rs.length; s.averageRating = rs.length ? rs.reduce((a, r) => a + r.rating, 0) / rs.length : 0; } }
    },
  };
  sessions = {
    create: async (userId: string, tokenHash: string, expiresAt: Date, ipAddress?: string | null, userAgent?: string | null) => { const s: SessionRecord = { id: newId("sess"), userId, tokenHash, ipAddress: ipAddress ?? null, userAgent: userAgent ?? null, expiresAt }; this.sessionsList.push(s); return s; },
    deleteByTokenHash: async (tokenHash: string) => { this.sessionsList = this.sessionsList.filter((s) => s.tokenHash !== tokenHash); },
    deleteAllForUser: async (userId: string) => { this.sessionsList = this.sessionsList.filter((s) => s.userId !== userId); },
  };
  resetTokens = {
    create: async (userId: string, tokenHash: string, expiresAt: Date) => { const t: TokenRecord = { id: newId("rst"), userId, tokenHash, expiresAt, usedAt: null }; this.resetTokensList.push(t); return t; },
    findValid: async (tokenHash: string) => { const t = this.resetTokensList.find((x) => x.tokenHash === tokenHash && !x.usedAt && x.expiresAt > new Date()); return t ?? null; },
    markUsed: async (id: string) => { const t = this.resetTokensList.find((x) => x.id === id); if (t) t.usedAt = new Date(); },
  };
  ping = async () => true;
}

/* ------------------------- Implementação Prisma/Postgres ------------------------- */

const prisma = new PrismaClient();
const movieInclude = { genres: true } as const;
const seriesInclude = { genres: true, seasons: { include: { episodes: true }, orderBy: { number: "asc" as const } } } as const;

function toMovie(m: unknown): Movie {
  const rec = m as { genres: { name: string }[] } & Omit<Movie, "genres">;
  return { ...rec, genres: rec.genres.map((g) => g.name) };
}
function toSeries(s: unknown, withSeasons: boolean): Series {
  const rec = s as { genres: { name: string }[]; seasons?: Season[] } & Omit<Series, "genres" | "seasons">;
  return { ...rec, genres: rec.genres.map((g) => g.name), seasons: withSeasons ? rec.seasons : undefined };
}

class PrismaStore implements DataStore {
  users = {
    findByEmail: async (email: string) => prisma.user.findUnique({ where: { email } }),
    findById: async (id: string) => prisma.user.findUnique({ where: { id } }),
    create: async (input: CreateUserInput) => prisma.user.create({ data: { name: input.name, email: input.email, passwordHash: input.passwordHash, role: input.role ?? "USER" } }),
    update: async (id: string, patch: Partial<Pick<User, "name" | "avatarUrl" | "passwordHash" | "emailVerified">>) => prisma.user.update({ where: { id }, data: patch }),
    list: async () => prisma.user.findMany({ orderBy: { createdAt: "desc" } }),
  };
  movies = {
    list: async () => (await prisma.movie.findMany({ include: movieInclude, orderBy: { popularity: "desc" } })).map(toMovie),
    findById: async (id: string) => { const m = await prisma.movie.findUnique({ where: { id }, include: movieInclude }); return m ? toMovie(m) : null; },
    create: async (input: CreateMovieInput) => toMovie(await prisma.movie.create({ data: { title: input.title, originalTitle: input.originalTitle ?? null, synopsis: input.synopsis ?? null, posterUrl: input.posterUrl ?? null, backdropUrl: input.backdropUrl ?? null, trailerUrl: input.trailerUrl ?? null, releaseYear: input.releaseYear ?? null, durationMin: input.durationMin ?? null, rating: input.rating ?? null, director: input.director ?? null, cast: input.cast ?? [], popularity: input.popularity ?? 0, genres: { connectOrCreate: (input.genres ?? []).map((name) => ({ where: { name }, create: { name } })) } }, include: movieInclude })),
    update: async (id: string, patch: Partial<CreateMovieInput>) => { const { genres, ...rest } = patch; return toMovie(await prisma.movie.update({ where: { id }, data: { ...rest, ...(genres ? { genres: { set: [], connectOrCreate: genres.map((name) => ({ where: { name }, create: { name } })) } } : {}) }, include: movieInclude })); },
    delete: async (id: string) => { await prisma.movie.delete({ where: { id } }); },
  };
  series = {
    list: async () => (await prisma.series.findMany({ include: { genres: true }, orderBy: { popularity: "desc" } })).map((s) => toSeries(s, false)),
    findById: async (id: string, withSeasons = false) => { const s = await prisma.series.findUnique({ where: { id }, include: withSeasons ? seriesInclude : { genres: true } }); return s ? toSeries(s, withSeasons) : null; },
    create: async (input: CreateSeriesInput) => toSeries(await prisma.series.create({ data: { title: input.title, synopsis: input.synopsis ?? null, posterUrl: input.posterUrl ?? null, backdropUrl: input.backdropUrl ?? null, trailerUrl: input.trailerUrl ?? null, startYear: input.startYear ?? null, endYear: input.endYear ?? null, rating: input.rating ?? null, creator: input.creator ?? null, cast: input.cast ?? [], popularity: input.popularity ?? 0, genres: { connectOrCreate: (input.genres ?? []).map((name) => ({ where: { name }, create: { name } })) } }, include: { genres: true } }), false),
    update: async (id: string, patch: Partial<CreateSeriesInput>) => { const { genres, ...rest } = patch; return toSeries(await prisma.series.update({ where: { id }, data: { ...rest, ...(genres ? { genres: { set: [], connectOrCreate: genres.map((name) => ({ where: { name }, create: { name } })) } } : {}) }, include: { genres: true } }), false); },
    delete: async (id: string) => { await prisma.series.delete({ where: { id } }); },
  };
  genres = { list: async () => (await prisma.genre.findMany({ orderBy: { name: "asc" } })).map((g) => g.name) };
  favorites = {
    listByUser: async (userId: string) => prisma.favorite.findMany({ where: { userId }, orderBy: { createdAt: "desc" } }),
    exists: async (userId: string, movieId?: string | null, seriesId?: string | null) => Boolean(await prisma.favorite.findFirst({ where: { userId, movieId: movieId ?? null, seriesId: seriesId ?? null } })),
    add: async (userId: string, movieId?: string | null, seriesId?: string | null) => prisma.favorite.create({ data: { userId, movieId: movieId ?? null, seriesId: seriesId ?? null } }),
    remove: async (userId: string, movieId?: string | null, seriesId?: string | null) => { const d = await prisma.favorite.deleteMany({ where: { userId, movieId: movieId ?? null, seriesId: seriesId ?? null } }); return d.count > 0; },
  };
  watchlist = {
    listByUser: async (userId: string) => prisma.watchlistItem.findMany({ where: { userId }, orderBy: { createdAt: "desc" } }),
    add: async (userId: string, movieId?: string | null, seriesId?: string | null) => prisma.watchlistItem.create({ data: { userId, movieId: movieId ?? null, seriesId: seriesId ?? null } }),
    remove: async (userId: string, movieId?: string | null, seriesId?: string | null) => { const d = await prisma.watchlistItem.deleteMany({ where: { userId, movieId: movieId ?? null, seriesId: seriesId ?? null } }); return d.count > 0; },
    setWatched: async (userId: string, movieId: string | null, seriesId: string | null, watched: boolean) => { const item = await prisma.watchlistItem.findFirst({ where: { userId, movieId, seriesId } }); if (!item) return null; return prisma.watchlistItem.update({ where: { id: item.id }, data: { watched } }); },
  };
  reviews = {
    listByMovie: async (movieId: string) => prisma.review.findMany({ where: { movieId }, orderBy: { createdAt: "desc" } }),
    listBySeries: async (seriesId: string) => prisma.review.findMany({ where: { seriesId }, orderBy: { createdAt: "desc" } }),
    listByUser: async (userId: string) => prisma.review.findMany({ where: { userId }, orderBy: { createdAt: "desc" } }),
    findByUserAndTitle: async (userId: string, movieId?: string | null, seriesId?: string | null) => prisma.review.findFirst({ where: { userId, movieId: movieId ?? null, seriesId: seriesId ?? null } }),
    upsert: async (userId: string, movieId: string | null, seriesId: string | null, rating: number, comment?: string | null) => {
      const existing = await prisma.review.findFirst({ where: { userId, movieId, seriesId } });
      if (existing) return prisma.review.update({ where: { id: existing.id }, data: { rating, comment: comment ?? null } });
      return prisma.review.create({ data: { userId, movieId, seriesId, rating, comment: comment ?? null } });
    },
    delete: async (id: string, userId: string) => { const d = await prisma.review.deleteMany({ where: { id, userId } }); return d.count > 0; },
    deleteAny: async (id: string) => { const d = await prisma.review.deleteMany({ where: { id } }); return d.count > 0; },
    recomputeAverages: async (movieId?: string | null, seriesId?: string | null) => {
      if (movieId) { const agg = await prisma.review.aggregate({ where: { movieId }, _avg: { rating: true }, _count: true }); await prisma.movie.update({ where: { id: movieId }, data: { averageRating: agg._avg.rating ?? 0, reviewCount: agg._count } }); }
      if (seriesId) { const agg = await prisma.review.aggregate({ where: { seriesId }, _avg: { rating: true }, _count: true }); await prisma.series.update({ where: { id: seriesId }, data: { averageRating: agg._avg.rating ?? 0, reviewCount: agg._count } }); }
    },
  };
  sessions = {
    create: async (userId: string, tokenHash: string, expiresAt: Date, ipAddress?: string | null, userAgent?: string | null) => prisma.session.create({ data: { userId, tokenHash, expiresAt, ipAddress: ipAddress ?? null, userAgent: userAgent ?? null } }),
    deleteByTokenHash: async (tokenHash: string) => { await prisma.session.deleteMany({ where: { tokenHash } }); },
    deleteAllForUser: async (userId: string) => { await prisma.session.deleteMany({ where: { userId } }); },
  };
  resetTokens = {
    create: async (userId: string, tokenHash: string, expiresAt: Date) => prisma.passwordResetToken.create({ data: { userId, tokenHash, expiresAt } }),
    findValid: async (tokenHash: string) => prisma.passwordResetToken.findFirst({ where: { tokenHash, usedAt: null, expiresAt: { gt: new Date() } } }),
    markUsed: async (id: string) => { await prisma.passwordResetToken.update({ where: { id }, data: { usedAt: new Date() } }); },
  };
  ping = async () => { await prisma.$queryRaw`SELECT 1`; return true; };
}

/* ------------------------- Seleção do store ------------------------- */

export const memoryStore = new MemoryStore();
const prismaStore = new PrismaStore();

export async function getStore(): Promise<DataStore> {
  if (env.useMemoryDb || !env.databaseUrl) {
    await memoryStore.seed();
    return memoryStore;
  }
  try {
    await prismaStore.ping();
    return prismaStore;
  } catch {
    if (env.nodeEnv === "production") throw new Error("Banco de dados indisponível.");
    console.warn("[cineverse] PostgreSQL indisponível — usando armazenamento em memória (USE_MEMORY_DB). Rode `docker compose up -d db` para usar o Postgres.");
    await memoryStore.seed();
    return memoryStore;
  }
}

export function isMemoryStore(store: DataStore): boolean {
  return store === memoryStore;
}

export { prisma };
