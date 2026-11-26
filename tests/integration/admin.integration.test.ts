// @vitest-environment node
import { describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "@backend/app";

process.env.USE_MEMORY_DB = "true";
process.env.JWT_SECRET = "teste-integracao-segredo-32-caracteres";

const app = createApp();
const suffix = () => Math.random().toString(36).slice(2, 8);

async function adminAgent() {
  const agent = request.agent(app);
  await agent.post("/api/auth/login").send({ email: "admin@cineverse.dev", password: "Admin123!" });
  return agent;
}

async function userAgent() {
  const agent = request.agent(app);
  await agent.post("/api/auth/register").send({ name: "Comum", email: `comum-${suffix()}@exemplo.com`, password: "Senha123" });
  return agent;
}

describe("admin.integration — permissões", () => {
  it("usuário comum não acessa /api/admin/stats (403)", async () => {
    const agent = await userAgent();
    const res = await agent.get("/api/admin/stats");
    expect(res.status).toBe(403);
  });

  it("usuário não autenticado não acessa /api/admin/stats (401)", async () => {
    const res = await request(app).get("/api/admin/stats");
    expect(res.status).toBe(401);
  });

  it("administrador acessa o dashboard", async () => {
    const agent = await adminAgent();
    const res = await agent.get("/api/admin/stats");
    expect(res.status).toBe(200);
    expect(res.body.movies).toBeGreaterThanOrEqual(12);
    expect(res.body.series).toBeGreaterThanOrEqual(6);
    expect(res.body.users).toBeGreaterThanOrEqual(2);
  });

  it("administrador lista usuários", async () => {
    const agent = await adminAgent();
    const res = await agent.get("/api/admin/users");
    expect(res.status).toBe(200);
    expect(res.body.some((u: { email: string }) => u.email === "admin@cineverse.dev")).toBe(true);
    expect(res.body.every((u: { passwordHash?: string }) => u.passwordHash === undefined)).toBe(true);
  });
});

describe("admin.integration — CRUD de filmes", () => {
  it("administrador cria filme", async () => {
    const agent = await adminAgent();
    const res = await agent.post("/api/movies").send({ title: `Filme Teste ${suffix()}`, releaseYear: 2025, genres: ["Drama"] });
    expect(res.status).toBe(201);
    expect(res.body.title).toMatch(/Filme Teste/);
  });

  it("usuário comum não pode criar filme (403)", async () => {
    const agent = await userAgent();
    const res = await agent.post("/api/movies").send({ title: "Não autorizado", genres: [] });
    expect(res.status).toBe(403);
  });

  it("administrador edita e exclui filme", async () => {
    const agent = await adminAgent();
    const created = await agent.post("/api/movies").send({ title: `Editar ${suffix()}`, releaseYear: 2024, genres: [] });
    const id = created.body.id as string;
    const updated = await agent.put(`/api/movies/${id}`).send({ title: "Título Editado" });
    expect(updated.status).toBe(200);
    expect(updated.body.title).toBe("Título Editado");
    const deleted = await agent.delete(`/api/movies/${id}`);
    expect(deleted.status).toBe(200);
    const gone = await request(app).get(`/api/movies/${id}`);
    expect(gone.status).toBe(404);
  });

  it("criar filme sem título retorna 400", async () => {
    const agent = await adminAgent();
    const res = await agent.post("/api/movies").send({ releaseYear: 2024 });
    expect(res.status).toBe(400);
  });
});
