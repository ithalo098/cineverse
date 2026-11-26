import { test, expect } from "@playwright/test";
import { registerUser, openFirstMovie } from "./helpers";

test.describe("avaliações E2E", () => {
  test("criar avaliação aparece na página do filme", async ({ page }) => {
    await registerUser(page);
    await openFirstMovie(page);
    const comment = `E2E incrível ${Date.now()}`;
    await page.getByLabel("Nota (1 a 10)").fill("9");
    await page.getByLabel("Comentário").fill(comment);
    await page.getByRole("button", { name: "Salvar avaliação" }).click();
    await expect(page.getByRole("status")).toContainText(/avaliação salva/i);
    await expect(page.locator("article", { hasText: comment })).toBeVisible();
  });

  test("alterar avaliação atualiza em vez de duplicar", async ({ page }) => {
    await registerUser(page);
    await openFirstMovie(page);
    await page.getByLabel("Nota (1 a 10)").fill("8");
    await page.getByLabel("Comentário").fill(`E2E primeira ${Date.now()}`);
    await page.getByRole("button", { name: "Salvar avaliação" }).click();
    await expect(page.getByRole("status")).toContainText(/avaliação salva/i);
    const updated = `E2E atualizada ${Date.now()}`;
    await page.getByLabel("Nota (1 a 10)").fill("10");
    await page.getByLabel("Comentário").fill(updated);
    await page.getByRole("button", { name: "Salvar avaliação" }).click();
    const article = page.locator("article", { hasText: updated });
    await expect(article).toBeVisible();
    await expect(article.getByText("★ 10/10")).toBeVisible();
  });

  test("nota fora de 1 a 10 é rejeitada", async ({ page }) => {
    await registerUser(page);
    await openFirstMovie(page);
    // O navegador bloqueia o envio (min=1, max=10); a API rejeita com 400
    // (cobertura em tests/integration/reviews.integration.test.ts).
    await page.getByLabel("Nota (1 a 10)").fill("11");
    const valid = await page.getByLabel("Nota (1 a 10)").evaluate((el) => (el as HTMLInputElement).validity.valid);
    expect(valid).toBe(false);
    await expect(page.getByText("Avaliação salva!")).toHaveCount(0);
  });
});
