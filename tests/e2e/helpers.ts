import type { Page } from "@playwright/test";

export function uniqueEmail(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}@exemplo.com`;
}

export async function registerUser(page: Page, name = "Usuário E2E"): Promise<string> {
  const email = uniqueEmail("e2e");
  await page.goto("/cadastro");
  await page.getByLabel("Nome").fill(name);
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha").fill("Senha123");
  await page.getByRole("button", { name: "Criar conta" }).click();
  await page.waitForURL("/", { timeout: 15000 });
  return email;
}

export async function loginUser(page: Page, email: string, password = "Senha123"): Promise<void> {
  await page.goto("/login");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha").fill(password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.waitForURL("/", { timeout: 15000 });
}

export async function loginAdmin(page: Page): Promise<void> {
  await loginUser(page, "admin@cineverse.dev", "Admin123!");
}

export async function openFirstMovie(page: Page): Promise<void> {
  await page.goto("/catalogo");
  await page.getByRole("link", { name: /Duna: Parte Dois/ }).first().click();
  await page.waitForURL(/\/filmes\//, { timeout: 15000 });
}
