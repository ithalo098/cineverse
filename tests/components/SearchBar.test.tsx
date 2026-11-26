// @vitest-environment jsdom
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import SearchBar from "@frontend/components/SearchBar";

describe("SearchBar", () => {
  it("renderiza o campo de pesquisa com label acessível", () => {
    render(<SearchBar />, { wrapper: MemoryRouter });
    expect(screen.getByLabelText(/pesquisar filmes e séries/i)).toBeInTheDocument();
    expect(screen.getByRole("search")).toBeInTheDocument();
  });

  it("permite digitar a pesquisa", async () => {
    const user = userEvent.setup();
    render(<SearchBar />, { wrapper: MemoryRouter });
    const input = screen.getByLabelText(/pesquisar filmes e séries/i);
    await user.type(input, "Duna");
    expect(input).toHaveValue("Duna");
  });

  it("tem botão de pesquisa", () => {
    render(<SearchBar />, { wrapper: MemoryRouter });
    expect(screen.getByRole("button", { name: /pesquisar/i })).toBeInTheDocument();
  });
});
