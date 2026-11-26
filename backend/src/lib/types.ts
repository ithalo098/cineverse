export type Role = "USER" | "ADMIN";

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  emailVerified: boolean;
  avatarUrl?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Movie {
  id: string;
  tmdbId?: number | null;
  title: string;
  originalTitle?: string | null;
  synopsis?: string | null;
  posterUrl?: string | null;
  backdropUrl?: string | null;
  trailerUrl?: string | null;
  releaseYear?: number | null;
  durationMin?: number | null;
  rating?: string | null;
  director?: string | null;
  cast: string[];
  genres: string[];
  averageRating: number;
  reviewCount: number;
  popularity: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Episode {
  id: string;
  number: number;
  title: string;
  synopsis?: string | null;
  durationMin?: number | null;
}

export interface Season {
  id: string;
  number: number;
  title?: string | null;
  synopsis?: string | null;
  releaseYear?: number | null;
  episodes: Episode[];
}

export interface Series {
  id: string;
  tmdbId?: number | null;
  title: string;
  synopsis?: string | null;
  posterUrl?: string | null;
  backdropUrl?: string | null;
  trailerUrl?: string | null;
  startYear?: number | null;
  endYear?: number | null;
  rating?: string | null;
  creator?: string | null;
  cast: string[];
  genres: string[];
  averageRating: number;
  reviewCount: number;
  popularity: number;
  seasons?: Season[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Favorite {
  id: string;
  userId: string;
  movieId?: string | null;
  seriesId?: string | null;
  createdAt: Date;
}

export interface WatchlistItem {
  id: string;
  userId: string;
  movieId?: string | null;
  seriesId?: string | null;
  watched: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Review {
  id: string;
  userId: string;
  movieId?: string | null;
  seriesId?: string | null;
  rating: number;
  comment?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface SessionRecord {
  id: string;
  userId: string;
  tokenHash: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  expiresAt: Date;
}

export interface TokenRecord {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  usedAt?: Date | null;
}

export function publicUser(u: User) {
  return { id: u.id, name: u.name, email: u.email, role: u.role, emailVerified: u.emailVerified, avatarUrl: u.avatarUrl ?? null, createdAt: u.createdAt };
}

export function hashToken(token: string): string {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const crypto = require("node:crypto") as typeof import("node:crypto");
  return crypto.createHash("sha256").update(token).digest("hex");
}
