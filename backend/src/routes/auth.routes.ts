import { Router, type Response } from "express";
import rateLimit from "express-rate-limit";
import crypto from "node:crypto";
import { getStore } from "../lib/store";
import { hashPassword, validatePasswordPolicy, verifyPassword } from "../lib/password";
import { signToken } from "../lib/jwt";
import { hashToken, publicUser } from "../lib/types";
import { AppError } from "../lib/errors";
import { changePasswordSchema, forgotPasswordSchema, loginSchema, parseBody, registerSchema, resetPasswordSchema, updateProfileSchema } from "../lib/validation";
import { requireAuth, type AuthRequest } from "../middleware/auth";
import { env } from "../config/env";

const router = Router();
const COOKIE_NAME = "token";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  // Em testes E2E o limite pode ser elevado via LOGIN_RATE_LIMIT_MAX.
  limit: Number(process.env.LOGIN_RATE_LIMIT_MAX ?? 10),
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Muitas tentativas de login. Tente novamente em 15 minutos." },
});

function setAuthCookie(res: Response, token: string): void {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.nodeEnv === "production",
    sameSite: "lax",
    maxAge: SESSION_TTL_MS,
    path: "/",
  });
}

async function issueSession(req: AuthRequest, res: Response, userId: string, email: string, role: "USER" | "ADMIN"): Promise<string> {
  const token = signToken({ sub: userId, email, role });
  const store = await getStore();
  // IP registrado apenas para auditoria (LGPD); nunca usado como identidade.
  await store.sessions.create(userId, hashToken(token), new Date(Date.now() + SESSION_TTL_MS), req.ip ?? null, req.headers["user-agent"] ?? null);
  setAuthCookie(res, token);
  return token;
}

router.post("/register", async (req, res, next) => {
  try {
    const data = parseBody(registerSchema, req.body);
    const policyError = validatePasswordPolicy(data.password);
    if (policyError) throw new AppError(400, policyError);
    const store = await getStore();
    const existing = await store.users.findByEmail(data.email);
    if (existing) throw new AppError(409, "Já existe uma conta com este e-mail.");
    const user = await store.users.create({ name: data.name, email: data.email, passwordHash: await hashPassword(data.password), role: "USER" });
    await issueSession(req, res, user.id, user.email, user.role);
    res.status(201).json({ user: publicUser(user) });
  } catch (err) { next(err); }
});

router.post("/login", loginLimiter, async (req, res, next) => {
  try {
    const data = parseBody(loginSchema, req.body);
    const store = await getStore();
    const user = await store.users.findByEmail(data.email);
    if (!user || !(await verifyPassword(data.password, user.passwordHash))) {
      throw new AppError(401, "E-mail ou senha incorretos.");
    }
    await issueSession(req, res, user.id, user.email, user.role);
    res.json({ user: publicUser(user) });
  } catch (err) { next(err); }
});

router.post("/logout", requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const store = await getStore();
    if (req.token) await store.sessions.deleteByTokenHash(hashToken(req.token));
    res.clearCookie(COOKIE_NAME, { path: "/" });
    res.json({ ok: true });
  } catch (err) { next(err); }
});

router.get("/me", requireAuth, (req: AuthRequest, res) => {
  res.json({ user: req.user });
});

router.patch("/me", requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const data = parseBody(updateProfileSchema, req.body);
    const store = await getStore();
    const user = await store.users.update(req.user!.id, data);
    res.json({ user: publicUser(user) });
  } catch (err) { next(err); }
});

router.post("/change-password", requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const data = parseBody(changePasswordSchema, req.body);
    const policyError = validatePasswordPolicy(data.newPassword);
    if (policyError) throw new AppError(400, policyError);
    const store = await getStore();
    const user = await store.users.findById(req.user!.id);
    if (!user || !(await verifyPassword(data.currentPassword, user.passwordHash))) {
      throw new AppError(401, "Senha atual incorreta.");
    }
    await store.users.update(user.id, { passwordHash: await hashPassword(data.newPassword) });
    await store.sessions.deleteAllForUser(user.id);
    res.clearCookie(COOKIE_NAME, { path: "/" });
    res.json({ ok: true, message: "Senha alterada. Faça login novamente." });
  } catch (err) { next(err); }
});

router.post("/forgot-password", async (req, res, next) => {
  try {
    const data = parseBody(forgotPasswordSchema, req.body);
    const store = await getStore();
    const user = await store.users.findByEmail(data.email);
    // Resposta genérica para não revelar se o e-mail existe.
    if (user) {
      const token = crypto.randomBytes(32).toString("hex");
      await store.resetTokens.create(user.id, hashToken(token), new Date(Date.now() + 60 * 60 * 1000));
      // Em produção, enviar por e-mail. Fora de produção, o token é devolvido
      // apenas para permitir o fluxo de testes — nunca em produção.
      if (env.nodeEnv !== "production") {
        res.json({ ok: true, message: "Se o e-mail existir, você receberá as instruções.", devResetToken: token });
        return;
      }
    }
    res.json({ ok: true, message: "Se o e-mail existir, você receberá as instruções." });
  } catch (err) { next(err); }
});

router.post("/reset-password", async (req, res, next) => {
  try {
    const data = parseBody(resetPasswordSchema, req.body);
    const policyError = validatePasswordPolicy(data.password);
    if (policyError) throw new AppError(400, policyError);
    const store = await getStore();
    const record = await store.resetTokens.findValid(hashToken(data.token));
    if (!record) throw new AppError(400, "Token inválido ou expirado.");
    await store.users.update(record.userId, { passwordHash: await hashPassword(data.password) });
    await store.resetTokens.markUsed(record.id);
    await store.sessions.deleteAllForUser(record.userId);
    res.json({ ok: true, message: "Senha redefinida. Faça login com a nova senha." });
  } catch (err) { next(err); }
});

export default router;
