import { describe, it, expect } from "vitest";
import { hashPassword, verifyPassword, validatePasswordPolicy } from "@backend/lib/password";

describe("password.service — hash", () => {
  it("gera hash diferente da senha em texto puro", async () => {
    const hash = await hashPassword("Senha123");
    expect(hash).not.toBe("Senha123");
  });
  it("verifica a senha correta", async () => {
    const hash = await hashPassword("Senha123");
    expect(await verifyPassword("Senha123", hash)).toBe(true);
  });
  it("rejeita senha incorreta", async () => {
    const hash = await hashPassword("Senha123");
    expect(await verifyPassword("SenhaErrada1", hash)).toBe(false);
  });
  it("dois hashes da mesma senha são diferentes (salt)", async () => {
    expect(await hashPassword("Senha123")).not.toBe(await hashPassword("Senha123"));
  });
});

describe("password.service — política de senha", () => {
  it("aceita senha forte", () => {
    expect(validatePasswordPolicy("SenhaForte123")).toBeNull();
  });
  it("rejeita senha curta", () => {
    expect(validatePasswordPolicy("Ab1")).toMatch(/8 caracteres/);
  });
  it("rejeita senha sem minúscula", () => {
    expect(validatePasswordPolicy("SENHA123")).toMatch(/minúscula/);
  });
  it("rejeita senha sem maiúscula", () => {
    expect(validatePasswordPolicy("senha123")).toMatch(/maiúscula/);
  });
  it("rejeita senha sem número", () => {
    expect(validatePasswordPolicy("SenhaABC")).toMatch(/número/);
  });
});
