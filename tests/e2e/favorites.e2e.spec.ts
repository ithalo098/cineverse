import { test, expect } from "@playwright/test";
import { registerUser, openFirstMovie } from "./helpers";

test.describe("favoritos E2E", () => {
  test("adicionar favorito e consultar na página de favoritos", async ({ page }) => {
    await registerUser(page);
    await openFirstMovie(page);
    await page.getByRole("button", { name: "Adicionar aos favoritos" }).click();
    await expect(page.getByRole("status")).toContainText(/adicionado aos favoritos/i);
    await page.goto("/favoritos");
    await expect(page.getByRole("link", { name: /Duna: Parte Dois/ })).toBeVisible();
  });

  test("remover favorito", async ({ page }) => {
    await registerUser(page);
    await openFirstMovie(page);
    await page.getByRole("button", { name: "Adicionar aos favoritos" }).click();
    await expect(page.getByRole("status")).toContainText(/adicionado/i);
    await page.goto("/favoritos");
    await page.getByRole("button", { name: /remover duna/i }).click();
    await expect(page.getByText("Você ainda não tem favoritos")).toBeVisible();
  });

  test("favorito persiste após recarregar a página", async ({ page }) => {
    await registerUser(page);
    await openFirstMovie(page);
    await page.getByRole("button", { name: "Adicionar aos favoritos" }).click();
    await expect(page.getByRole("status")).toContainText(/adicionado/i);
    await page.reload();
    await page.goto("/favoritos");
    await expect(page.getByRole("link", { name: /Duna: Parte Dois/ })).toBeVisible();
  });

  test("favoritar duas vezes mostra erro de duplicação", async ({ page }) => {
    await registerUser(page);
    await openFirstMovie(page);
    await page.getByRole("button", { name: "Adicionar aos favoritos" }).click();
    await expect(page.getByRole("status")).toContainText(/adicionado/i);
    await page.getByRole("button", { name: "Adicionar aos favoritos" }).click();
    await expect(page.getByRole("alert")).toContainText(/já está nos favoritos/i);
  });
});
