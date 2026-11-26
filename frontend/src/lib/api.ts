import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:4000/api",
  withCredentials: true,
});

export interface User {
  id: string;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
  emailVerified: boolean;
  avatarUrl?: string | null;
  createdAt: string;
}

export interface Movie {
  id: string;
  title: string;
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
  similar?: Movie[];
}

export interface Season {
  id: string;
  number: number;
  title?: string | null;
  episodes: { id: string; number: number; title: string; durationMin?: number | null }[];
}

export interface Series {
  id: string;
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
  similar?: Series[];
}

export interface Review {
  id: string;
  userId: string;
  movieId?: string | null;
  seriesId?: string | null;
  rating: number;
  comment?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Paginated<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export function apiErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { error?: string } | undefined;
    if (data?.error) return data.error;
    if (err.response?.status === 0 || !err.response) return "Não foi possível conectar ao servidor. Verifique se o backend está rodando.";
  }
  return "Ocorreu um erro inesperado.";
}
