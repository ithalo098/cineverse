import { describe, it, expect } from "vitest";
import { isDuplicateFavorite, paginate } from "@backend/services/catalog.service";

describe("favorite.service — duplicação", () => {
  const favorites = [{ userId: "u1", movieId: "m1", seriesId: null }];
  it("detecta favorito duplicado", () => {
    expect(isDuplicateFavorite(favorites, "u1", "m1", null)).toBe(true);
  });
  it("permite o mesmo filme para outro usuário", () => {
    expect(isDuplicateFavorite(favorites, "u2", "m1", null)).toBe(false);
  });
  it("permite outro filme para o mesmo usuário", () => {
    expect(isDuplicateFavorite(favorites, "u1", "m2", null)).toBe(false);
  });
  it("distingue filme de série", () => {
    expect(isDuplicateFavorite(favorites, "u1", null, "s1")).toBe(false);
  });
  it("lista vazia nunca é duplicata", () => {
    expect(isDuplicateFavorite([], "u1", "m1", null)).toBe(false);
  });
});

describe("favorite.service — consulta", () => {
  it("pagina a lista de favoritos", () => {
    const list = Array.from({ length: 5 }, (_, i) => ({ userId: "u1", movieId: `m${i}`, seriesId: null }));
    expect(paginate(list, 1, 2).total).toBe(5);
    expect(paginate(list, 3, 2).data).toHaveLength(1);
  });
});
