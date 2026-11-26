import { describe, it, expect } from "vitest";
import { parseBody, registerSchema, movieSchema, reviewSchema, favoriteSchema } from "@backend/lib/validation";

describe("validation — e-mail e senha", () => {
  it("valida e-mail correto", () => {
    expect(parseBody(registerSchema, { name: "Ana", email: "ana@exemplo.com", password: "Senha123" }).email).toBe("ana@exemplo.com");
  });
  it("rejeita e-mail sem @", () => {
    expect(() => parseBody(registerSchema, { name: "Ana", email: "anaexemplo.com", password: "Senha123" })).toThrow(/e-mail válido/);
  });
  it("rejeita nome com menos de 2 caracteres", () => {
    expect(() => parseBody(registerSchema, { name: "A", email: "ana@exemplo.com", password: "Senha123" })).toThrow();
  });
});

describe("validation — dados de filmes", () => {
  it("valida filme completo", () => {
    const movie = parseBody(movieSchema, { title: "Duna", releaseYear: 2024, durationMin: 166, rating: "14", genres: ["Ficção Científica"] });
    expect(movie.title).toBe("Duna");
  });
  it("rejeita filme sem título", () => {
    expect(() => parseBody(movieSchema, { releaseYear: 2024 })).toThrow();
  });
  it("rejeita classificação indicativa inválida", () => {
    expect(() => parseBody(movieSchema, { title: "X", rating: "99" })).toThrow();
  });
  it("rejeita ano fora do intervalo", () => {
    expect(() => parseBody(movieSchema, { title: "X", releaseYear: 1800 })).toThrow();
  });
});

describe("validation — avaliações", () => {
  it("aceita nota 1 e nota 10", () => {
    expect(parseBody(reviewSchema, { rating: 1 }).rating).toBe(1);
    expect(parseBody(reviewSchema, { rating: 10 }).rating).toBe(10);
  });
  it("rejeita nota 0", () => {
    expect(() => parseBody(reviewSchema, { rating: 0 })).toThrow(/mínima/);
  });
  it("rejeita nota 11", () => {
    expect(() => parseBody(reviewSchema, { rating: 11 })).toThrow(/máxima/);
  });
  it("rejeita comentário com mais de 2000 caracteres", () => {
    expect(() => parseBody(reviewSchema, { rating: 5, comment: "x".repeat(2001) })).toThrow();
  });
});

describe("validation — favoritos", () => {
  it("aceita movieId ou seriesId", () => {
    expect(parseBody(favoriteSchema, { movieId: "m1" }).movieId).toBe("m1");
    expect(parseBody(favoriteSchema, { seriesId: "s1" }).seriesId).toBe("s1");
  });
  it("rejeita ambos ou nenhum", () => {
    expect(() => parseBody(favoriteSchema, { movieId: "m1", seriesId: "s1" })).toThrow();
    expect(() => parseBody(favoriteSchema, {})).toThrow();
  });
});
