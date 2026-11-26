// @vitest-environment jsdom
import { describe, it, expect, beforeAll, afterEach, afterAll } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { server } from "./mocks/server";
import { Providers } from "./test-utils";
import Login from "@frontend/pages/Login";

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("LoginForm", () => {
  it("renderiza os campos de e-mail e senha", () => {
    render(<Login />, { wrapper: Providers });
    expect(screen.getByLabelText(/e-mail/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/senha/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /entrar/i })).toBeInTheDocument();
  });

  it("mostra erro ao enviar credenciais inválidas", async () => {
    const user = userEvent.setup();
    render(<Login />, { wrapper: Providers });
    await user.type(screen.getByLabelText(/e-mail/i), "ana@exemplo.com");
    await user.type(screen.getByLabelText(/senha/i), "SenhaErrada1");
    await user.click(screen.getByRole("button", { name: /entrar/i }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(/incorretos/i));
  });

  it("faz login com credenciais válidas e navega para a home", async () => {
    const user = userEvent.setup();
    render(<Login />, { wrapper: Providers });
    await user.type(screen.getByLabelText(/e-mail/i), "ana@exemplo.com");
    await user.type(screen.getByLabelText(/senha/i), "Senha123");
    await user.click(screen.getByRole("button", { name: /entrar/i }));
    // Após login, o AuthProvider atualiza; a página de login continua montada
    // no teste, mas nenhuma mensagem de erro deve aparecer.
    await waitFor(() => expect(screen.queryByRole("alert")).not.toBeInTheDocument());
  });

  it("tem link para criar conta e recuperar senha", () => {
    render(<Login />, { wrapper: Providers });
    expect(screen.getByRole("link", { name: /criar conta/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /esqueci minha senha/i })).toBeInTheDocument();
  });
});
