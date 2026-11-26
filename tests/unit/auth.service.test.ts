import { describe, it, expect } from "vitest";
import { hashPassword, verifyPassword, validatePasswordPolicy } from "@backend/lib/password";
import { signToken, verifyToken } from "@backend/lib/jwt";
import { parseBody, registerSchema, loginSchema } from "@backend/lib/validation";

describe("auth.service — cadastro e validação", () => {
  it("aceita cadastro válido", () => {
    const data = parseBody(registerSchema, { name: "Ana", email: "ana@exemplo.com", password: "Senha123" });
    expect(data.email).toBe("ana@exemplo.com");
  });

  it("rejeita e-mail inválido", () => {
    expect(() => parseBody(registerSchema, { name: "Ana", email: "nao-e-email", password: "Senha123" })).toThrow();
  });

  it("rejeita senha com menos de 8 caracteres", () => {
    expect(() => parseBody(registerSchema, { name: "Ana", email: "ana@exemplo.com", password: "Ab1" })).toThrow();
  });

  it("rejeita login sem e-mail válido", () => {
    expect(() => parseBody(loginSchema, { email: "x", password: "Senha123" })).toThrow();
  });
});

describe("auth.service — hash de senha (bcrypt)", () => {
  it("gera hash diferente da senha em texto puro e verifica a senha correta", async () => {
    const hash = await hashPassword("Senha123");
    expect(hash).not.toBe("Senha123");
    expect(await verifyPassword("Senha123", hash)).toBe(true);
  });

  it("rejeita senha incorreta", async () => {
    const hash = await hashPassword("Senha123");
    expect(await verifyPassword("SenhaErrada1", hash)).toBe(false);
  });

  it("dois hashes da mesma senha são diferentes (salt)", async () => {
    const a = await hashPassword("Senha123");
    const b = await hashPassword("Senha123");
    expect(a).not.toBe(b);
  });
});

describe("auth.service — política de senha", () => {
  it("aceita senha forte", () => {
    expect(validatePasswordPolicy("Senha123")).toBeNull();
  });
  it("rejeita senha curta", () => {
    expect(validatePasswordPolicy("Ab1")).toMatch(/8 caracteres/);
  });
  it("rejeita senha sem maiúscula", () => {
    expect(validatePasswordPolicy("senha123")).toMatch(/maiúscula/);
  });
  it("rejeita senha sem número", () => {
    expect(validatePasswordPolicy("SenhaABC")).toMatch(/número/);
  });
});

describe("auth.service — token JWT", () => {
  it("emite e verifica token válido", () => {
    const token = signToken({ sub: "user_1", email: "ana@exemplo.com", role: "USER" });
    const payload = verifyToken(token);
    expect(payload.sub).toBe("user_1");
    expect(payload.role).toBe("USER");
  });

  it("regressão: dois logins do mesmo usuário no mesmo segundo geram tokens diferentes", () => {
    // Sem jti único, os dois tokens eram idênticos (iat em segundos) e o
    // segundo login falhava no Postgres com P2002 em Session.tokenHash.
    const token1 = signToken({ sub: "user_1", email: "ana@exemplo.com", role: "USER" });
    const token2 = signToken({ sub: "user_1", email: "ana@exemplo.com", role: "USER" });
    expect(token1).not.toBe(token2);
  });

  it("rejeita token adulterado", () => {
    const token = signToken({ sub: "user_1", email: "ana@exemplo.com", role: "USER" });
    expect(() => verifyToken(token + "x")).toThrow();
  });

  it("rejeita token expirado", async () => {
    const { default: jwt } = await import("jsonwebtoken");
    const expired = jwt.sign({ sub: "user_1" }, process.env.JWT_SECRET ?? "dev-secret-troque-em-producao-com-32-caracteres", { expiresIn: "-1s" });
    expect(() => verifyToken(expired)).toThrow(/expired/i);
  });

  it("identifica erro de token expirado", async () => {
    const { default: jwt } = await import("jsonwebtoken");
    const { isTokenExpiredError } = await import("@backend/lib/jwt");
    const expiredError = new jwt.TokenExpiredError("jwt expired", new Date());
    expect(isTokenExpiredError(expiredError)).toBe(true);
    expect(isTokenExpiredError(new Error("outro erro"))).toBe(false);
  });
});
