import "dotenv/config";

export const env = {
  port: Number(process.env.PORT ?? 4000),
  nodeEnv: process.env.NODE_ENV ?? "development",
  databaseUrl: process.env.DATABASE_URL ?? "",
  jwtSecret: process.env.JWT_SECRET ?? "dev-secret-troque-em-producao-com-32-caracteres",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "7d",
  useMemoryDb: process.env.USE_MEMORY_DB === "true",
  tmdbApiKey: process.env.TMDB_API_KEY ?? "",
  tmdbBaseUrl: process.env.TMDB_BASE_URL ?? "https://api.themoviedb.org/3",
  tmdbImageBaseUrl: process.env.TMDB_IMAGE_BASE_URL ?? "https://image.tmdb.org/t/p/w500",
  frontendUrl: process.env.FRONTEND_URL ?? "http://localhost:5173",
};

if (env.nodeEnv === "production" && env.jwtSecret.startsWith("dev-secret")) {
  throw new Error("JWT_SECRET deve ser definido em produção.");
}
