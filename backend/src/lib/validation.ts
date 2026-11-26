import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2, "O nome deve ter ao menos 2 caracteres.").max(100),
  email: z.string().email("Informe um e-mail válido."),
  password: z.string().min(8, "A senha deve ter no mínimo 8 caracteres."),
});

export const loginSchema = z.object({
  email: z.string().email("Informe um e-mail válido."),
  password: z.string().min(1, "Informe a senha."),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Informe um e-mail válido."),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, "Token obrigatório."),
  password: z.string().min(8, "A senha deve ter no mínimo 8 caracteres."),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8, "A nova senha deve ter no mínimo 8 caracteres."),
});

export const updateProfileSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  avatarUrl: z.string().url("URL de avatar inválida.").optional().nullable(),
});

export const movieSchema = z.object({
  title: z.string().min(1, "O título é obrigatório."),
  originalTitle: z.string().optional(),
  synopsis: z.string().optional(),
  posterUrl: z.string().url().optional().nullable(),
  backdropUrl: z.string().url().optional().nullable(),
  trailerUrl: z.string().url().optional().nullable(),
  releaseYear: z.number().int().min(1888).max(2100).optional().nullable(),
  durationMin: z.number().int().positive().optional().nullable(),
  rating: z.enum(["L", "10", "12", "14", "16", "18"]).optional().nullable(),
  director: z.string().optional(),
  cast: z.array(z.string()).default([]),
  genres: z.array(z.string()).default([]),
  popularity: z.number().optional(),
});

export const seriesSchema = z.object({
  title: z.string().min(1, "O título é obrigatório."),
  synopsis: z.string().optional(),
  posterUrl: z.string().url().optional().nullable(),
  backdropUrl: z.string().url().optional().nullable(),
  trailerUrl: z.string().url().optional().nullable(),
  startYear: z.number().int().min(1900).max(2100).optional().nullable(),
  endYear: z.number().int().min(1900).max(2100).optional().nullable(),
  rating: z.enum(["L", "10", "12", "14", "16", "18"]).optional().nullable(),
  creator: z.string().optional(),
  cast: z.array(z.string()).default([]),
  genres: z.array(z.string()).default([]),
  popularity: z.number().optional(),
});

export const reviewSchema = z.object({
  rating: z.number().int().min(1, "A nota mínima é 1.").max(10, "A nota máxima é 10."),
  comment: z.string().max(2000, "O comentário deve ter no máximo 2000 caracteres.").optional(),
});

export const favoriteSchema = z.object({
  movieId: z.string().optional(),
  seriesId: z.string().optional(),
}).refine((d) => Boolean(d.movieId) !== Boolean(d.seriesId), {
  message: "Informe movieId ou seriesId (apenas um).",
});

export const watchlistSchema = favoriteSchema;

export function parseBody<T>(schema: z.ZodSchema<T>, body: unknown): T {
  const result = schema.safeParse(body);
  if (!result.success) {
    const message = result.error.issues.map((i) => i.message).join(" ");
    const err = new Error(message) as Error & { status?: number; details?: unknown };
    err.status = 400;
    err.details = result.error.issues;
    throw err;
  }
  return result.data;
}
