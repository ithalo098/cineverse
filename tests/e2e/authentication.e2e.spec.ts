import { test, expect } from "@playwright/test";
import { registerUser, loginUser, uniqueEmail } from "./helpers";

test.describe("autenticação E2E", () => {
  test("cadastro cria conta e entra na home", async ({ page }) => {
    await registerUser(page);
    await expect(page.getByRole("link", { name: "Usuário" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Favoritos" })).toBeVisible();
  });

  test("login com credenciais válidas", async ({ page }) => {
    const email = await registerUser(page);
    await page.getByRole("button", { name: "Sair" }).click();
    await loginUser(page, email);
    await expect(page.getByRole("link", { name: "Favoritos" })).toBeVisible();
  });

  test("login inválido mostra erro", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("E-mail").fill("ninguem@exemplo.com");
    await page.getByLabel("Senha").fill("SenhaErrada1");
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page.getByRole("alert")).toContainText(/incorretos/i);
  });

  test("logout retorna à navegação de visitante", async ({ page }) => {
    await registerUser(page);
    await page.getByRole("button", { name: "Sair" }).click();
    await expect(page.getByRole("link", { name: "Entrar" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Favoritos" })).not.toBeVisible();
  });

  test("página protegida redireciona para o login", async ({ page }) => {
    await page.goto("/favoritos");
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByRole("heading", { name: /entrar no cineverse/i })).toBeVisible();
  });

  test("recuperação de senha envia instruções", async ({ page }) => {
    const email = uniqueEmail("recuperar");
    await page.goto("/recuperar-senha");
    await page.getByLabel("E-mail").fill(email);
    await page.getByRole("button", { name: "Enviar instruções" }).click();
    await expect(page.getByRole("status")).toContainText(/receberá as instruções/i);
  });
});
