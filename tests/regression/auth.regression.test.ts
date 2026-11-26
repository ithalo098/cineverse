// @vitest-environment node
// Regressão: correções de autenticação não podem quebrar cadastro/login/sessão.
import { describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "@backend/app";

process.env.USE_MEMORY_DB = "true";
process.env.JWT_SECRET = "teste-regressao-segredo-32-caracteres";

const app = createApp();
const suffix = () => Math.random().toString(36).slice(2, 8);

describe("auth.regression", () => {
  it("corrigir o login não quebra o cadastro", async () => {
    const email = `reg-${suffix()}@exemplo.com`;
    const reg = await request(app).post("/api/auth/register").send({ name: "Regressão", email, password: "Senha123" });
    expect(reg.status).toBe(201);
    const login = await request(app).post("/api/auth/login").send({ email, password: "Senha123" });
    expect(login.status).toBe(200);
  });

  it("redefinir a senha não quebra o login com a nova senha", async () => {
    const email = `reg-reset-${suffix()}@exemplo.com`;
    await request(app).post("/api/auth/register").send({ name: "Regressão", email, password: "Senha123" });
    const forgot = await request(app).post("/api/auth/forgot-password").send({ email });
    const token = forgot.body.devResetToken as string;
    expect(token).toBeTruthy();
    await request(app).post("/api/auth/reset-password").send({ token, password: "NovaSenha123" });
    const login = await request(app).post("/api/auth/login").send({ email, password: "NovaSenha123" });
    expect(login.status).toBe(200);
    const oldLogin = await request(app).post("/api/auth/login").send({ email, password: "Senha123" });
    expect(oldLogin.status).toBe(401);
  });

  it("alterar a senha invalida sessões antigas", async () => {
    const agent = request.agent(app);
    const email = `reg-sessao-${suffix()}@exemplo.com`;
    await agent.post("/api/auth/register").send({ name: "Regressão", email, password: "Senha123" });
    const change = await agent.post("/api/auth/change-password").send({ currentPassword: "Senha123", newPassword: "OutraSenha123" });
    expect(change.status).toBe(200);
    const me = await agent.get("/api/auth/me");
    expect(me.status).toBe(401);
  });

  it("sessão continua válida em requisições subsequentes", async () => {
    const agent = request.agent(app);
    await agent.post("/api/auth/login").send({ email: "usuario@cineverse.dev", password: "Usuario123!" });
    expect((await agent.get("/api/auth/me")).status).toBe(200);
    expect((await agent.get("/api/auth/me")).status).toBe(200);
    expect((await agent.get("/api/favorites")).status).toBe(200);
  });
});
