// @vitest-environment jsdom
import { describe, it, expect, beforeAll, afterEach, afterAll, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { server } from "./mocks/server";
import { Providers } from "./test-utils";
import FavoriteButton from "@frontend/components/FavoriteButton";

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("FavoriteButton", () => {
  it("renderiza o botão de favoritar", async () => {
    render(<FavoriteButton movieId="movie_1" />, { wrapper: Providers });
    await waitFor(() => expect(screen.getByRole("button", { name: /adicionar aos favoritos/i })).toBeInTheDocument());
  });

  it("adiciona aos favoritos e mostra confirmação", async () => {
    const user = userEvent.setup();
    render(<FavoriteButton movieId="movie_1" />, { wrapper: Providers });
    const button = await screen.findByRole("button", { name: /adicionar aos favoritos/i });
    await user.click(button);
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent(/adicionado aos favoritos/i));
  });

  it("botão fica desabilitado sem usuário autenticado", async () => {
    // Sobrescreve /auth/me para simular visitante deslogado.
    const { http, HttpResponse } = await import("msw");
    server.use(http.get("http://localhost:4000/api/auth/me", () => HttpResponse.json({ error: "Autenticação necessária." }, { status: 401 })));
    render(<FavoriteButton movieId="movie_1" />, { wrapper: Providers });
    const button = await screen.findByRole("button", { name: /adicionar aos favoritos/i });
    expect(button).toBeDisabled();
  });
});
