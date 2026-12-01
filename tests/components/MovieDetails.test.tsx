// @vitest-environment jsdom
import { describe, it, expect, beforeAll, afterEach, afterAll } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { server } from "./mocks/server";
import { AuthProvider } from "@frontend/context/AuthContext";
import MovieDetails from "@frontend/pages/MovieDetails";

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

function renderDetails() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <MemoryRouter initialEntries={["/filmes/movie_1"]}>
          <Routes>
            <Route path="/filmes/:id" element={<MovieDetails />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>,
  );
}

describe("MovieDetails", () => {
  it("mostra estado de carregamento e depois os detalhes", async () => {
    renderDetails();
    expect(screen.getByText(/carregando/i)).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("heading", { name: "Duna: Parte Dois" })).toBeInTheDocument());
    expect(screen.getByText(/Paul Atreides/)).toBeInTheDocument();
    expect(screen.getByText(/Denis Villeneuve/)).toBeInTheDocument();
  });

  it("mostra elenco e gêneros", async () => {
    renderDetails();
    await waitFor(() => expect(screen.getByText(/Timothée Chalamet/)).toBeInTheDocument());
    expect(screen.getByText(/Aventura/)).toBeInTheDocument();
  });

  it("mostra o botão grande de assistir ao trailer", async () => {
    renderDetails();
    await waitFor(() => expect(screen.getByRole("heading", { name: "Duna: Parte Dois" })).toBeInTheDocument());
    const link = screen.getByRole("link", { name: /assistir ao trailer/i });
    expect(link).toHaveAttribute("href", "https://www.youtube.com/watch?v=QqmbrvluQRA");
    expect(link).toHaveAttribute("target", "_blank");
  });

  it("mostra estado vazio de avaliações", async () => {
    renderDetails();
    await waitFor(() => expect(screen.getByText(/ainda não há avaliações/i)).toBeInTheDocument());
  });
});
