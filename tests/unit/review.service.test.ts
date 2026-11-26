import { describe, it, expect } from "vitest";
import { computeAverage, isValidRating, upsertReview } from "@backend/services/catalog.service";

describe("review.service — média", () => {
  it("calcula a média corretamente", () => {
    expect(computeAverage([10, 8, 9])).toEqual({ average: 9, count: 3 });
  });
  it("arredonda a média para 1 casa decimal", () => {
    expect(computeAverage([10, 9, 9]).average).toBe(9.3);
  });
  it("média de lista vazia é zero", () => {
    expect(computeAverage([])).toEqual({ average: 0, count: 0 });
  });
  it("média de uma única avaliação é a própria nota", () => {
    expect(computeAverage([7])).toEqual({ average: 7, count: 1 });
  });
});

describe("review.service — validação de nota", () => {
  it("aceita nota 1 e nota 10", () => {
    expect(isValidRating(1)).toBe(true);
    expect(isValidRating(10)).toBe(true);
  });
  it("rejeita nota abaixo de 1", () => {
    expect(isValidRating(0)).toBe(false);
  });
  it("rejeita nota acima de 10", () => {
    expect(isValidRating(11)).toBe(false);
  });
  it("rejeita nota não inteira", () => {
    expect(isValidRating(7.5)).toBe(false);
  });
  it("rejeita nota não numérica", () => {
    expect(isValidRating("8")).toBe(false);
    expect(isValidRating(null)).toBe(false);
  });
});

describe("review.service — uma avaliação por usuário por título", () => {
  it("atualiza a avaliação em vez de duplicar", () => {
    const existing = [{ userId: "u1", movieId: "m1", seriesId: null, rating: 7 }];
    const updated = upsertReview(existing, { userId: "u1", movieId: "m1", seriesId: null, rating: 9 });
    expect(updated).toHaveLength(1);
    expect(updated[0].rating).toBe(9);
  });
  it("cria avaliação quando não existe", () => {
    const updated = upsertReview([], { userId: "u1", movieId: "m1", seriesId: null, rating: 8 });
    expect(updated).toHaveLength(1);
  });
  it("não confunde avaliação de filme com a de série", () => {
    const existing = [{ userId: "u1", movieId: "m1", seriesId: null, rating: 7 }];
    const updated = upsertReview(existing, { userId: "u1", movieId: null, seriesId: "s1", rating: 8 });
    expect(updated).toHaveLength(2);
  });
  it("não altera avaliações de outros usuários", () => {
    const existing = [{ userId: "u1", movieId: "m1", seriesId: null, rating: 7 }];
    const updated = upsertReview(existing, { userId: "u2", movieId: "m1", seriesId: null, rating: 10 });
    expect(updated).toHaveLength(2);
    expect(updated[0].rating).toBe(7);
  });
});
