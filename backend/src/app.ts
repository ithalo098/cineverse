import express, { type Express, type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { env } from "./config/env";
import authRoutes from "./routes/auth.routes";
import catalogRoutes from "./routes/catalog.routes";
import userRoutes from "./routes/user.routes";
import reviewsRoutes from "./routes/reviews.routes";
import adminRoutes from "./routes/admin.routes";

export function createApp(): Express {
  const app = express();
  app.use(helmet());
  app.use(cors({ origin: env.frontendUrl, credentials: true }));
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());

  app.get("/api/health", (_req, res) => res.json({ ok: true, service: "cineverse", version: "0.1.0" }));
  app.use("/api/auth", authRoutes);
  app.use("/api", catalogRoutes);
  app.use("/api", userRoutes);
  app.use("/api", reviewsRoutes);
  app.use("/api/admin", adminRoutes);

  app.use((_req, res) => res.status(404).json({ error: "Rota não encontrada." }));

  // Tratamento central de erros — nunca vaza stack nem dados sensíveis.
  app.use((err: Error & { status?: number }, _req: Request, res: Response, _next: NextFunction) => {
    // O Express só reconhece o middleware de erro com 4 parâmetros; _next fica sem uso.
    void _next;
    const status = err.status && err.status >= 400 && err.status < 600 ? err.status : 500;
    if (status >= 500) console.error("[cineverse]", err);
    res.status(status).json({ error: err.message || "Erro interno do servidor." });
  });
  return app;
}
