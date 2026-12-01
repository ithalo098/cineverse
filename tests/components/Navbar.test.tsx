// @vitest-environment jsdom
import { describe, it, expect, beforeAll, afterEach, afterAll } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { server, mockAdmin } from "./mocks/server";
import { Providers } from "./test-utils";
import Navbar from "@frontend/components/Navbar";

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("Navbar", () => {
  it("mostra a marca CINEVERSE e links principais", async () => {
    render(<Navbar />, { wrapper: Providers });
    expect(screen.getByRole("link", { name: /cine\s*verse/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Início" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Catálogo" })).toBeInTheDocument();
  });

  it("usuário autenticado vê nome, Favoritos e Minha Lista", async () => {
    render(<Navbar />, { wrapper: Providers });
    await waitFor(() => expect(screen.getByRole("link", { name: "Favoritos" })).toBeInTheDocument());
    expect(screen.getByRole("link", { name: /ana/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Minha Lista" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /sair/i })).toBeInTheDocument();
  });

  it("administrador vê link para o Admin", async () => {
    server.use(http.get("http://localhost:4000/api/auth/me", () => HttpResponse.json({ user: mockAdmin })));
    render(<Navbar />, { wrapper: Providers });
    // O nome do admin ("Admin") também aparece no link do perfil; por isso
    // o link do painel é verificado pelo href.
    await waitFor(() => expect(document.querySelector('a[href="/admin"]')).toBeInTheDocument());
  });

  it("visitante deslogado vê Entrar e Criar conta", async () => {
    server.use(http.get("http://localhost:4000/api/auth/me", () => HttpResponse.json({ error: "Autenticação necessária." }, { status: 401 })));
    render(<Navbar />, { wrapper: Providers });
    await waitFor(() => expect(screen.getByRole("link", { name: "Entrar" })).toBeInTheDocument());
    expect(screen.getByRole("link", { name: "Criar conta" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Favoritos" })).not.toBeInTheDocument();
  });
});
