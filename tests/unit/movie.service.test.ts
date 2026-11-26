import { describe, it, expect } from "vitest";
import { applyMovieFilters, paginate } from "@backend/services/catalog.service";

const movies = [
  { id: "1", title: "Duna: Parte Dois", director: "Denis Villeneuve", cast: ["Timothée Chalamet"], genres: ["Ficção Científica"], releaseYear: 2024, rating: "14", averageRating: 9.2, popularity: 98 },
  { id: "2", title: "Interestelar", director: "Christopher Nolan", cast: ["Matthew McConaughey"], genres: ["Ficção Científica", "Drama"], releaseYear: 2014, rating: "12", averageRating: 9.0, popularity: 95 },
  { id: "3", title: "Parasita", director: "Bong Joon-ho", cast: ["Song Kang-ho"], genres: ["Drama"], releaseYear: 2019, rating: "16", averageRating: 8.8, popularity: 93 },
  { id: "4", title: "Corra!", director: "Jordan Peele", cast: ["Daniel Kaluuya"], genres: ["Terror"], releaseYear: 2017, rating: "16", averageRating: 8.1, popularity: 88 },
];

describe("movie.service — busca", () => {
  it("encontra filme por título", () => {
    expect(applyMovieFilters(movies, { q: "duna" })).toHaveLength(1);
  });
  it("encontra filme por diretor", () => {
    expect(applyMovieFilters(movies, { q: "nolan" })[0].title).toBe("Interestelar");
  });
  it("encontra filme por ator", () => {
    expect(applyMovieFilters(movies, { q: "kaluuya" })[0].title).toBe("Corra!");
  });
  it("retorna vazio quando não há resultados", () => {
    expect(applyMovieFilters(movies, { q: "titulo-inexistente-xyz" })).toHaveLength(0);
  });
  it("busca sem diferenciar maiúsculas e minúsculas", () => {
    expect(applyMovieFilters(movies, { q: "DUNA" })).toHaveLength(1);
  });
});

describe("movie.service — filtros e ordenação", () => {
  it("filtra por gênero", () => {
    expect(applyMovieFilters(movies, { genre: "Drama" })).toHaveLength(2);
  });
  it("filtra por ano", () => {
    expect(applyMovieFilters(movies, { year: 2024 })).toHaveLength(1);
  });
  it("filtra por classificação indicativa", () => {
    expect(applyMovieFilters(movies, { rating: "16" })).toHaveLength(2);
  });
  it("filtra por avaliação mínima", () => {
    expect(applyMovieFilters(movies, { minRating: 9 })).toHaveLength(2);
  });
  it("ordena por título (A–Z)", () => {
    const titles = applyMovieFilters(movies, { sort: "title" }).map((m) => m.title);
    expect(titles).toEqual(["Corra!", "Duna: Parte Dois", "Interestelar", "Parasita"]);
  });
  it("ordena por avaliação", () => {
    expect(applyMovieFilters(movies, { sort: "rating" })[0].title).toBe("Duna: Parte Dois");
  });
  it("ordena por lançamento", () => {
    expect(applyMovieFilters(movies, { sort: "release" })[0].title).toBe("Duna: Parte Dois");
  });
  it("ordena por popularidade por padrão", () => {
    expect(applyMovieFilters(movies, {})[0].title).toBe("Duna: Parte Dois");
  });
});

describe("movie.service — paginação", () => {
  it("pagina corretamente", () => {
    const page1 = paginate(movies, 1, 2);
    expect(page1.data).toHaveLength(2);
    expect(page1.total).toBe(4);
    expect(page1.totalPages).toBe(2);
    expect(paginate(movies, 2, 2).data).toHaveLength(2);
  });
  it("limita o tamanho da página a 100", () => {
    expect(paginate(movies, 1, 500).limit).toBe(100);
  });
  it("página inválida cai para a página 1", () => {
    expect(paginate(movies, 0, 2).page).toBe(1);
  });
});
