// @vitest-environment jsdom
import { describe, it, expect, beforeAll, afterEach, afterAll } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { server, mockAdmin } from "./mocks/server";
import { Providers } from "./test-utils";
import Admin from "@frontend/pages/Admin";

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

function renderAdmin() {
  server.use(http.get("http://localhost:4000/api/auth/me", () => HttpResponse.json({ user: mockAdmin })));
  return render(<Admin />, { wrapper: Providers });
}

describe("AdminDashboard", () => {
  it("mostra as estatísticas do painel", async () => {
    renderAdmin();
    await waitFor(() => expect(screen.getByText("Painel administrativo")).toBeInTheDocument());
    await waitFor(() => expect(screen.getByText("Usuários")).toBeInTheDocument());
    expect(screen.getByText("Filmes")).toBeInTheDocument();
    expect(screen.getByText("Séries")).toBeInTheDocument();
  });

  it("lista usuários com papéis", async () => {
    renderAdmin();
    await waitFor(() => expect(screen.getByText(/ana@exemplo.com/)).toBeInTheDocument());
    expect(screen.getByText("ADMIN")).toBeInTheDocument();
  });

  it("tem formulário de cadastro de filme", async () => {
    renderAdmin();
    await waitFor(() => expect(screen.getByPlaceholderText("Título")).toBeInTheDocument());
    expect(screen.getByRole("button", { name: /cadastrar filme/i })).toBeInTheDocument();
  });

  it("valida título obrigatório no formulário", async () => {
    const user = userEvent.setup();
    renderAdmin();
    await waitFor(() => expect(screen.getByPlaceholderText("Título")).toBeInTheDocument());
    const title = screen.getByPlaceholderText("Título") as HTMLInputElement;
    expect(title.required).toBe(true);
    await user.click(screen.getByRole("button", { name: /cadastrar filme/i }));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});
