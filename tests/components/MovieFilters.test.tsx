// @vitest-environment jsdom
import { describe, it, expect, beforeAll, afterEach, afterAll } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { server } from "./mocks/server";
import { Providers } from "./test-utils";
import Catalog from "@frontend/pages/Catalog";

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("MovieFilters (Catálogo)", () => {
  it("renderiza filtros de gênero, ano, classificação e ordenação", async () => {
    render(<Catalog />, { wrapper: Providers });
    await waitFor(() => expect(screen.getByText("Duna: Parte Dois")).toBeInTheDocument());
    expect(screen.getByLabelText(/gênero/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/ano/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/classificação/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/ordenar por/i)).toBeInTheDocument();
  });

  it("lista filmes do catálogo", async () => {
    render(<Catalog />, { wrapper: Providers });
    await waitFor(() => expect(screen.getByText("Duna: Parte Dois")).toBeInTheDocument());
    expect(screen.getByText(/1 resultado/)).toBeInTheDocument();
  });

  it("mostra estado vazio quando a pesquisa não tem resultados", async () => {
    const user = userEvent.setup();
    render(<Catalog />, { wrapper: Providers });
    await waitFor(() => expect(screen.getByText("Duna: Parte Dois")).toBeInTheDocument());
    await user.type(screen.getByLabelText(/pesquisa/i), "zzz-inexistente-zzz");
    await waitFor(() => expect(screen.getByText(/nenhum resultado encontrado/i)).toBeInTheDocument());
  });

  it("permite alternar entre Filmes e Séries", async () => {
    const user = userEvent.setup();
    render(<Catalog />, { wrapper: Providers });
    await user.click(screen.getByRole("button", { name: "Séries" }));
    await waitFor(() => expect(screen.getByText(/nenhum resultado encontrado/i)).toBeInTheDocument());
  });
});
