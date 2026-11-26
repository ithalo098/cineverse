import { test, expect } from "@playwright/test";
import { loginAdmin, registerUser, uniqueEmail } from "./helpers";

test.describe("admin E2E", () => {
  test("login administrativo abre o painel", async ({ page }) => {
    await loginAdmin(page);
    await page.goto("/admin");
    await expect(page.getByRole("heading", { name: "Painel administrativo" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Usuários" })).toBeVisible();
  });

  test("usuário comum é bloqueado no painel", async ({ page }) => {
    await registerUser(page);
    await page.goto("/admin");
    await expect(page).toHaveURL("/");
  });

  test("admin cadastra filme e ele aparece no catálogo", async ({ page }) => {
    const title = `Filme E2E ${Date.now()}`;
    await loginAdmin(page);
    await page.goto("/admin");
    await page.getByPlaceholder("Título").fill(title);
    await page.getByPlaceholder("Sinopse").fill("Filme criado pelo teste E2E.");
    await page.getByPlaceholder("Ano").fill("2025");
    await page.getByRole("button", { name: "Cadastrar filme" }).click();
    await expect(page.getByRole("status")).toContainText(/filme cadastrado/i);
    await page.goto("/catalogo");
    await page.getByLabel("Pesquisa", { exact: true }).fill(title);
    await expect(page.getByRole("link", { name: new RegExp(title) })).toBeVisible();
  });

  test("admin exclui filme", async ({ page }) => {
    const title = `Excluir E2E ${Date.now()}`;
    await loginAdmin(page);
    await page.goto("/admin");
    await page.getByPlaceholder("Título").fill(title);
    await page.getByRole("button", { name: "Cadastrar filme" }).click();
    await expect(page.getByRole("status")).toContainText(/filme cadastrado/i);
    page.on("dialog", (dialog) => dialog.accept());
    await page.locator("li", { hasText: title }).getByRole("button", { name: "Excluir" }).click();
    await page.waitForTimeout(500);
    await page.goto("/catalogo");
    await page.getByLabel("Pesquisa", { exact: true }).fill(title);
    await expect(page.getByText("Nenhum resultado encontrado")).toBeVisible();
  });
});
