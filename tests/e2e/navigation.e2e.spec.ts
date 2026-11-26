import { test, expect } from "@playwright/test";
import { registerUser } from "./helpers";

test.describe("navegação E2E", () => {
  test("navegar entre páginas pelos links do menu", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Catálogo", exact: true }).click();
    await expect(page).toHaveURL(/\/catalogo/);
    await page.getByRole("link", { name: "Início", exact: true }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test("página 404 para rota inexistente", async ({ page }) => {
    await page.goto("/rota-que-nao-existe");
    await expect(page.getByText("404")).toBeVisible();
    await expect(page.getByText("Página não encontrada")).toBeVisible();
    await page.getByRole("link", { name: "Voltar para o início" }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test("layout responsivo mobile mostra navegação", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await expect(page.getByRole("link", { name: /cineverse/i })).toBeVisible();
    await expect(page.getByRole("link", { name: "Catálogo", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Filmes populares" })).toBeVisible();
  });

  test("usuário logado navega para perfil e favoritos", async ({ page }) => {
    await registerUser(page, "Navegação E2E");
    await page.getByRole("link", { name: "Favoritos" }).click();
    await expect(page).toHaveURL(/\/favoritos/);
    await expect(page.getByRole("heading", { name: "Meus favoritos" })).toBeVisible();
    await page.getByRole("link", { name: "Navegação" }).click();
    await expect(page).toHaveURL(/\/perfil/);
    await expect(page.getByRole("heading", { name: "Meu perfil" })).toBeVisible();
  });
});
