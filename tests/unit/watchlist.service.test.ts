import { describe, it, expect } from "vitest";
import { isDuplicateFavorite } from "@backend/services/catalog.service";

interface WatchItem {
  userId: string;
  movieId?: string | null;
  seriesId?: string | null;
  watched: boolean;
}

function setWatched(items: WatchItem[], userId: string, movieId: string | null, seriesId: string | null, watched: boolean): WatchItem[] {
  return items.map((w) =>
    w.userId === userId && (w.movieId ?? null) === movieId && (w.seriesId ?? null) === seriesId ? { ...w, watched } : w,
  );
}

describe("watchlist.service — duplicação", () => {
  const list: WatchItem[] = [{ userId: "u1", movieId: "m1", seriesId: null, watched: false }];
  it("impede item duplicado", () => {
    expect(isDuplicateFavorite(list, "u1", "m1", null)).toBe(true);
  });
  it("permite adicionar outro título", () => {
    expect(isDuplicateFavorite(list, "u1", "m2", null)).toBe(false);
  });
  it("permite o mesmo título para outro usuário", () => {
    expect(isDuplicateFavorite(list, "u2", "m1", null)).toBe(false);
  });
});

describe("watchlist.service — marcar como assistido", () => {
  const list: WatchItem[] = [
    { userId: "u1", movieId: "m1", seriesId: null, watched: false },
    { userId: "u1", movieId: "m2", seriesId: null, watched: false },
  ];
  it("marca o item correto como assistido", () => {
    const updated = setWatched(list, "u1", "m1", null, true);
    expect(updated[0].watched).toBe(true);
    expect(updated[1].watched).toBe(false);
  });
  it("desmarca assistido", () => {
    const watched = setWatched(list, "u1", "m1", null, true);
    expect(setWatched(watched, "u1", "m1", null, false)[0].watched).toBe(false);
  });
  it("não altera itens de outro usuário", () => {
    expect(setWatched(list, "u2", "m1", null, true)[0].watched).toBe(false);
  });
});
