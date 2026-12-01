// @vitest-environment jsdom
import { describe, it, expect, beforeAll, afterEach, afterAll } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { server } from "./mocks/server";
import { AuthProvider } from "@frontend/context/AuthContext";
import SeriesDetails from "@frontend/pages/SeriesDetails";

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

function renderDetails() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <MemoryRouter initialEntries={["/series/series_1"]}>
          <Routes>
            <Route path="/series/:id" element={<SeriesDetails />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>,
  );
}

describe("SeriesDetails", () => {
  it("mostra os detalhes e as temporadas", async () => {
    renderDetails();
    await waitFor(() => expect(screen.getByRole("heading", { name: "Breaking Bad" })).toBeInTheDocument());
    expect(screen.getByText(/Vince Gilligan/)).toBeInTheDocument();
    expect(screen.getByText(/Piloto/)).toBeInTheDocument();
  });

  it("mostra o botão grande de assistir ao trailer", async () => {
    renderDetails();
    await waitFor(() => expect(screen.getByRole("heading", { name: "Breaking Bad" })).toBeInTheDocument());
    const link = screen.getByRole("link", { name: /assistir ao trailer/i });
    expect(link).toHaveAttribute("href", "https://www.youtube.com/watch?v=XZ8daibM3AE");
    expect(link).toHaveAttribute("target", "_blank");
  });
});
