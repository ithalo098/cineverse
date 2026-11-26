import { test, expect } from "@playwright/test";

test.describe("catálogo de filmes E2E", () => {
  test("home mostra destaque, populares e séries", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("Destaque da semana")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Filmes populares" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Séries populares" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Categorias" })).toBeVisible();
  });

  test("abrir catálogo e consultar detalhes do filme", async ({ page }) => {
    await page.goto("/catalogo");
    await expect(page.getByRole("heading", { name: "Catálogo" })).toBeVisible();
    await page.getByRole("link", { name: /Duna: Parte Dois/ }).first().click();
    await expect(page).toHaveURL(/\/filmes\//);
    await expect(page.getByRole("heading", { name: "Duna: Parte Dois" })).toBeVisible();
    await expect(page.getByText(/Paul Atreides/)).toBeVisible();
    await expect(page.getByText(/Denis Villeneuve/)).toBeVisible();
  });

  test("pesquisar filme por título", async ({ page }) => {
    await page.goto("/catalogo");
    await page.getByLabel("Pesquisa", { exact: true }).fill("Parasita");
    await expect(page.getByRole("link", { name: /Parasita/ })).toBeVisible();
    await expect(page.getByText(/1 resultado/)).toBeVisible();
  });

  test("filtrar por gênero", async ({ page }) => {
    await page.goto("/catalogo");
    await page.getByLabel("Gênero").selectOption("Drama");
    await expect(page.getByText(/resultados?/)).toBeVisible();
    await expect(page.getByRole("link", { name: /Parasita/ })).toBeVisible();
  });

  test("pesquisa inexistente mostra estado vazio", async ({ page }) => {
    await page.goto("/catalogo");
    await page.getByLabel("Pesquisa", { exact: true }).fill("zzz-filme-que-nao-existe-zzz");
    await expect(page.getByText("Nenhum resultado encontrado")).toBeVisible();
  });

  test("detalhe da série mostra temporadas e episódios", async ({ page }) => {
    await page.goto("/catalogo?tipo=series");
    await page.getByRole("link", { name: /Breaking Bad/ }).first().click();
    await expect(page).toHaveURL(/\/series\//);
    await expect(page.getByRole("heading", { name: "Breaking Bad" })).toBeVisible();
    await expect(page.getByText("Temporadas e episódios")).toBeVisible();
    await expect(page.getByText(/Piloto/)).toBeVisible();
  });
});
