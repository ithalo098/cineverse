import { describe, it, expect } from "vitest";
import { canAccessAdmin, canEditReview, canDeleteReview, canAccessOwnData, requireRole } from "@backend/services/permission.service";

describe("permission.service — acesso administrativo", () => {
  it("usuário comum não acessa o admin", () => {
    expect(canAccessAdmin("USER")).toBe(false);
  });
  it("administrador acessa o admin", () => {
    expect(canAccessAdmin("ADMIN")).toBe(true);
  });
  it("sem papel, acesso negado", () => {
    expect(canAccessAdmin(null)).toBe(false);
    expect(canAccessAdmin(undefined)).toBe(false);
  });
});

describe("permission.service — avaliações", () => {
  it("dono da avaliação pode editá-la", () => {
    expect(canEditReview("u1", "u1", "USER")).toBe(true);
  });
  it("outro usuário não pode editar avaliação alheia", () => {
    expect(canEditReview("u2", "u1", "USER")).toBe(false);
  });
  it("admin pode moderar avaliação de outro usuário", () => {
    expect(canEditReview("admin", "u1", "ADMIN")).toBe(true);
    expect(canDeleteReview("admin", "u1", "ADMIN")).toBe(true);
  });
  it("usuário comum não pode excluir avaliação alheia", () => {
    expect(canDeleteReview("u2", "u1", "USER")).toBe(false);
  });
});

describe("permission.service — dados de outro usuário", () => {
  it("acesso negado para usuário comum", () => {
    expect(canAccessOwnData("u2", "u1", "USER")).toBe(false);
  });
  it("acesso permitido ao próprio dono", () => {
    expect(canAccessOwnData("u1", "u1", "USER")).toBe(true);
  });
  it("admin pode acessar dados de qualquer usuário", () => {
    expect(canAccessOwnData("admin", "u1", "ADMIN")).toBe(true);
  });
  it("requireRole respeita a lista de papéis permitidos", () => {
    expect(requireRole("ADMIN", ["ADMIN"])).toBe(true);
    expect(requireRole("USER", ["ADMIN"])).toBe(false);
    expect(requireRole("USER", ["USER", "ADMIN"])).toBe(true);
  });
});
