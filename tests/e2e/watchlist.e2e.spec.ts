import { test, expect } from "@playwright/test";
import { registerUser, openFirstMovie } from "./helpers";

test.describe("lista para assistir E2E", () => {
  test("adicionar filme à lista e consultar", async ({ page }) => {
    await registerUser(page);
    await openFirstMovie(page);
    await page.getByRole("button", { name: "+ Minha lista" }).click();
    await expect(page.getByRole("status")).toContainText(/adicionado à sua lista/i);
    await page.goto("/minha-lista");
    await expect(page.getByRole("link", { name: /Duna: Parte Dois/ })).toBeVisible();
  });

  test("marcar como assistido", async ({ page }) => {
    await registerUser(page);
    await openFirstMovie(page);
    await page.getByRole("button", { name: "+ Minha lista" }).click();
    await expect(page.getByRole("status")).toContainText(/adicionado/i);
    await page.goto("/minha-lista");
    await page.getByRole("button", { name: "Marcar assistido" }).click();
    await expect(page.getByText("Assistido ✓")).toBeVisible();
  });

  test("remover filme da lista", async ({ page }) => {
    await registerUser(page);
    await openFirstMovie(page);
    await page.getByRole("button", { name: "+ Minha lista" }).click();
    await expect(page.getByRole("status")).toContainText(/adicionado/i);
    await page.goto("/minha-lista");
    await page.getByRole("button", { name: "Remover" }).click();
    await expect(page.getByText("Sua lista está vazia")).toBeVisible();
  });
});
