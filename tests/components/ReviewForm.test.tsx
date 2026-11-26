// @vitest-environment jsdom
import { describe, it, expect, beforeAll, afterEach, afterAll, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { server } from "./mocks/server";
import ReviewForm from "@frontend/components/ReviewForm";

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("ReviewForm", () => {
  it("renderiza nota e comentário", () => {
    render(<ReviewForm movieId="movie_1" onSaved={vi.fn()} />);
    expect(screen.getByLabelText(/nota/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/comentário/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /salvar avaliação/i })).toBeInTheDocument();
  });

  it("salva a avaliação e chama onSaved", async () => {
    const user = userEvent.setup();
    const onSaved = vi.fn();
    render(<ReviewForm movieId="movie_1" onSaved={onSaved} />);
    await user.clear(screen.getByLabelText(/nota/i));
    await user.type(screen.getByLabelText(/nota/i), "9");
    await user.type(screen.getByLabelText(/comentário/i), "Ótimo filme!");
    await user.click(screen.getByRole("button", { name: /salvar avaliação/i }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent(/avaliação salva/i));
    expect(onSaved).toHaveBeenCalled();
  });

  it("o campo de nota aceita apenas 1 a 10", () => {
    render(<ReviewForm movieId="movie_1" onSaved={vi.fn()} />);
    const input = screen.getByLabelText(/nota/i) as HTMLInputElement;
    expect(input.min).toBe("1");
    expect(input.max).toBe("10");
  });
});
