// @vitest-environment node
import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import { createApp } from "@backend/app";

process.env.USE_MEMORY_DB = "true";
process.env.JWT_SECRET = "teste-integracao-segredo-32-caracteres";

const app = createApp();
const suffix = () => Math.random().toString(36).slice(2, 8);

describe("auth.integration — POST /api/auth/register", () => {
  it("cadastra usuário válido e retorna 201", async () => {
    const email = `novo-${suffix()}@exemplo.com`;
    const res = await request(app).post("/api/auth/register").send({ name: "Novo Usuário", email, password: "Senha123" });
    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe(email);
    expect(res.body.user.passwordHash).toBeUndefined();
  });

  it("rejeita e-mail duplicado com 409", async () => {
    const email = `dup-${suffix()}@exemplo.com`;
    await request(app).post("/api/auth/register").send({ name: "Ana", email, password: "Senha123" });
    const res = await request(app).post("/api/auth/register").send({ name: "Beto", email, password: "Senha123" });
    expect(res.status).toBe(409);
  });

  it("rejeita e-mail inválido com 400", async () => {
    const res = await request(app).post("/api/auth/register").send({ name: "Ana", email: "invalido", password: "Senha123" });
    expect(res.status).toBe(400);
  });

  it("rejeita senha fraca com 400", async () => {
    const res = await request(app).post("/api/auth/register").send({ name: "Ana", email: `fraca-${suffix()}@exemplo.com`, password: "123" });
    expect(res.status).toBe(400);
  });
});

describe("auth.integration — login/logout/me", () => {
  it("login válido retorna usuário e cookie de sessão", async () => {
    const agent = request.agent(app);
    const res = await agent.post("/api/auth/login").send({ email: "admin@cineverse.dev", password: "Admin123!" });
    expect(res.status).toBe(200);
    expect(res.body.user.role).toBe("ADMIN");
    expect(res.headers["set-cookie"]?.join("")).toMatch(/token=/);
  });

  it("login com credenciais incorretas retorna 401", async () => {
    const res = await request(app).post("/api/auth/login").send({ email: "admin@cineverse.dev", password: "SenhaErrada1" });
    expect(res.status).toBe(401);
  });

  it("GET /me sem autenticação retorna 401", async () => {
    const res = await request(app).get("/api/auth/me");
    expect(res.status).toBe(401);
  });

  it("GET /me autenticado retorna o usuário", async () => {
    const agent = request.agent(app);
    await agent.post("/api/auth/login").send({ email: "usuario@cineverse.dev", password: "Usuario123!" });
    const res = await agent.get("/api/auth/me");
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe("usuario@cineverse.dev");
  });

  it("logout invalida a sessão", async () => {
    const agent = request.agent(app);
    await agent.post("/api/auth/login").send({ email: "usuario@cineverse.dev", password: "Usuario123!" });
    const logout = await agent.post("/api/auth/logout");
    expect(logout.status).toBe(200);
    const me = await agent.get("/api/auth/me");
    expect(me.status).toBe(401);
  });
});

describe("auth.integration — recuperação de senha", () => {
  it("forgot-password responde 200 mesmo para e-mail inexistente (não vaza existência)", async () => {
    const res = await request(app).post("/api/auth/forgot-password").send({ email: "ninguem@exemplo.com" });
    expect(res.status).toBe(200);
  });

  it("reset-password com token inválido retorna 400", async () => {
    const res = await request(app).post("/api/auth/reset-password").send({ token: "token-invalido", password: "NovaSenha123" });
    expect(res.status).toBe(400);
  });

  it("fluxo completo: solicita token e redefine a senha", async () => {
    const email = `reset-${suffix()}@exemplo.com`;
    await request(app).post("/api/auth/register").send({ name: "Reset", email, password: "Senha123" });
    const forgot = await request(app).post("/api/auth/forgot-password").send({ email });
    expect(forgot.status).toBe(200);
    const token = forgot.body.devResetToken as string;
    expect(token).toBeTruthy();
    const reset = await request(app).post("/api/auth/reset-password").send({ token, password: "NovaSenha123" });
    expect(reset.status).toBe(200);
    const login = await request(app).post("/api/auth/login").send({ email, password: "NovaSenha123" });
    expect(login.status).toBe(200);
  });
});
