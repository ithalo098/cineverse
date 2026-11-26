import type { NextFunction, Request, Response } from "express";
import { verifyToken } from "../lib/jwt";
import { getStore } from "../lib/store";
import { publicUser, type User } from "../lib/types";

export interface AuthRequest extends Request {
  user?: ReturnType<typeof publicUser>;
  token?: string;
}

/** Autenticação via cookie HttpOnly (token) ou header Authorization: Bearer. */
export async function requireAuth(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  const token = req.cookies?.token ?? req.headers.authorization?.replace(/^Bearer\s+/i, "");
  if (!token) {
    res.status(401).json({ error: "Autenticação necessária." });
    return;
  }
  try {
    const payload = verifyToken(token);
    const store = await getStore();
    const user: User | null = await store.users.findById(payload.sub);
    if (!user) {
      res.status(401).json({ error: "Usuário não encontrado." });
      return;
    }
    req.user = publicUser(user);
    req.token = token;
    next();
  } catch {
    res.status(401).json({ error: "Token inválido ou expirado." });
  }
}

export function requireAdmin(req: AuthRequest, res: Response, next: NextFunction): void {
  if (req.user?.role !== "ADMIN") {
    res.status(403).json({ error: "Acesso restrito a administradores." });
    return;
  }
  next();
}
