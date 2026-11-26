import { describe, it, expect } from "vitest";
import { AppError, errorMessage } from "@backend/lib/errors";

describe("errors", () => {
  it("AppError carrega o status HTTP", () => {
    const err = new AppError(404, "Filme não encontrado.");
    expect(err.status).toBe(404);
    expect(err.message).toBe("Filme não encontrado.");
    expect(err).toBeInstanceOf(Error);
  });

  it("errorMessage extrai a mensagem de um Error", () => {
    expect(errorMessage(new Error("falhou"))).toBe("falhou");
  });

  it("errorMessage retorna mensagem genérica para valor desconhecido", () => {
    expect(errorMessage("texto")).toBe("Erro interno do servidor.");
    expect(errorMessage(null)).toBe("Erro interno do servidor.");
  });
});
