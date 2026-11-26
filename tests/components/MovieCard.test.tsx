// @vitest-environment jsdom
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import MovieCard from "@frontend/components/MovieCard";
import { mockMovie } from "./mocks/server";

describe("MovieCard", () => {
  it("renderiza título, ano e gêneros", () => {
    render(<MovieCard item={mockMovie} />, { wrapper: MemoryRouter });
    expect(screen.getByText("Duna: Parte Dois")).toBeInTheDocument();
    expect(screen.getByText(/2024/)).toBeInTheDocument();
    expect(screen.getByText(/Ficção Científica/)).toBeInTheDocument();
  });

  it("mostra a nota média quando existe", () => {
    render(<MovieCard item={mockMovie} />, { wrapper: MemoryRouter });
    expect(screen.getByText(/9\.2/)).toBeInTheDocument();
  });

  it("exibe o pôster com alt acessível", () => {
    render(<MovieCard item={mockMovie} />, { wrapper: MemoryRouter });
    expect(screen.getByAltText("Pôster de Duna: Parte Dois")).toBeInTheDocument();
  });

  it("linka para a página de detalhes do filme", () => {
    render(<MovieCard item={mockMovie} />, { wrapper: MemoryRouter });
    expect(screen.getByRole("link")).toHaveAttribute("href", "/filmes/movie_1");
  });

  it("mostra o título mesmo sem pôster", () => {
    render(<MovieCard item={{ ...mockMovie, posterUrl: null }} />, { wrapper: MemoryRouter });
    // Sem pôster, o título aparece no fallback e no título do card.
    expect(screen.getAllByText("Duna: Parte Dois").length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByAltText("Pôster de Duna: Parte Dois")).not.toBeInTheDocument();
  });
});
