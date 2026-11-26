// @vitest-environment node
// Regressão: alterar permissões não pode permitir acesso indevido nem escalada de privilégio.
import { describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "@backend/app";

process.env.USE_MEMORY_DB = "true";
process.env.JWT_SECRET = "teste-regressao-segredo-32-caracteres";

const app = createApp();
const suffix = () => Math.random().toString(36).slice(2, 8);

async function userAgent() {
  const agent = request.agent(app);
  await agent.post("/api/auth/register").send({ name: "Reg", email: `reg-perm-${suffix()}@exemplo.com`, password: "Senha123" });
  return agent;
}

async function adminAgent() {
  const agent = request.agent(app);
  await agent.post("/api/auth/login").send({ email: "admin@cineverse.dev", password: "Admin123!" });
  return agent;
}

describe("permissions.regression", () => {
  it("usuário comum continua bloqueado no admin após mudanças", async () => {
    const agent = await userAgent();
    expect((await agent.get("/api/admin/stats")).status).toBe(403);
    expect((await agent.get("/api/admin/users")).status).toBe(403);
    expect((await agent.post("/api/movies").send({ title: "X", genres: [] })).status).toBe(403);
    expect((await agent.delete("/api/movies/qualquer")).status).toBe(403);
  });

  it("cadastro nunca cria administrador (sem escalada de privilégio)", async () => {
    const email = `reg-nopriv-${suffix()}@exemplo.com`;
    const res = await request(app).post("/api/auth/register").send({ name: "Reg", email, password: "Senha123", role: "ADMIN" });
    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe("USER");
    const agent = request.agent(app);
    await agent.post("/api/auth/login").send({ email, password: "Senha123" });
    expect((await agent.get("/api/admin/stats")).status).toBe(403);
  });

  it("token inválido continua sem acesso", async () => {
    const res = await request(app).get("/api/auth/me").set("Authorization", "Bearer token-invalido");
    expect(res.status).toBe(401);
    const admin = await request(app).get("/api/admin/stats").set("Authorization", "Bearer token-invalido");
    expect(admin.status).toBe(401);
  });

  it("usuário não pode excluir avaliação de outro usuário", async () => {
    const agentA = await userAgent();
    const agentB = await userAgent();
    const list = await request(app).get("/api/movies?limit=1");
    const movieId = list.body.data[0].id as string;
    const created = await agentA.post(`/api/movies/${movieId}/reviews`).send({ rating: 8, comment: `reg-${suffix()}` });
    const del = await agentB.delete(`/api/reviews/${created.body.id}`);
    expect(del.status).toBe(404);
    const reviews = await request(app).get(`/api/movies/${movieId}/reviews`);
    expect(reviews.body.some((r: { id: string }) => r.id === created.body.id)).toBe(true);
  });

  it("admin continua podendo moderar avaliações", async () => {
    const agent = await userAgent();
    const admin = await adminAgent();
    const list = await request(app).get("/api/movies?limit=1");
    const movieId = list.body.data[0].id as string;
    const created = await agent.post(`/api/movies/${movieId}/reviews`).send({ rating: 7, comment: `reg-mod-${suffix()}` });
    const del = await admin.delete(`/api/reviews/${created.body.id}`);
    expect(del.status).toBe(200);
  });
});
