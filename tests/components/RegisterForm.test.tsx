// @vitest-environment jsdom
import { describe, it, expect, beforeAll, afterEach, afterAll } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { server } from "./mocks/server";
import { Providers } from "./test-utils";
import Register from "@frontend/pages/Register";

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("RegisterForm", () => {
  it("renderiza nome, e-mail e senha", () => {
    render(<Register />, { wrapper: Providers });
    expect(screen.getByLabelText(/^nome/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/e-mail/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/senha/i)).toBeInTheDocument();
  });

  it("cria conta com dados válidos sem erro", async () => {
    const user = userEvent.setup();
    render(<Register />, { wrapper: Providers });
    await user.type(screen.getByLabelText(/^nome/i), "Ana Teste");
    await user.type(screen.getByLabelText(/e-mail/i), "ana-nova@exemplo.com");
    await user.type(screen.getByLabelText(/senha/i), "Senha123");
    await user.click(screen.getByRole("button", { name: /criar conta/i }));
    await waitFor(() => expect(screen.queryByRole("alert")).not.toBeInTheDocument());
  });

  it("mostra erro de e-mail duplicado", async () => {
    const user = userEvent.setup();
    render(<Register />, { wrapper: Providers });
    await user.type(screen.getByLabelText(/^nome/i), "Ana Teste");
    await user.type(screen.getByLabelText(/e-mail/i), "duplicado@exemplo.com");
    await user.type(screen.getByLabelText(/senha/i), "Senha123");
    await user.click(screen.getByRole("button", { name: /criar conta/i }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(/já existe/i));
  });

  it("exige senha com no mínimo 8 caracteres (validação do navegador/formulário)", async () => {
    render(<Register />, { wrapper: Providers });
    const password = screen.getByLabelText(/senha/i) as HTMLInputElement;
    expect(password.minLength).toBe(8);
  });
});
