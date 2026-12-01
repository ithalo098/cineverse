import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";

const API = "http://localhost:4000/api";

export const mockMovie = {
  id: "movie_1",
  title: "Duna: Parte Dois",
  synopsis: "Paul Atreides se une aos Fremen.",
  posterUrl: "https://picsum.photos/seed/cineverse-duna/500/750",
  backdropUrl: "https://picsum.photos/seed/cineverse-duna-bg/1280/720",
  trailerUrl: "https://www.youtube.com/watch?v=QqmbrvluQRA",
  releaseYear: 2024,
  durationMin: 166,
  rating: "14",
  director: "Denis Villeneuve",
  cast: ["Timothée Chalamet", "Zendaya"],
  genres: ["Ficção Científica", "Aventura"],
  averageRating: 9.2,
  reviewCount: 3,
  popularity: 98,
  similar: [],
};

export const mockSeries = {
  id: "series_1",
  title: "Breaking Bad",
  synopsis: "Um professor de química com câncer terminal passa a fabricar metanfetamina.",
  posterUrl: "https://picsum.photos/seed/cineverse-breaking-bad/500/750",
  backdropUrl: "https://picsum.photos/seed/cineverse-breaking-bad-bg/1280/720",
  trailerUrl: "https://www.youtube.com/watch?v=XZ8daibM3AE",
  startYear: 2008,
  endYear: 2013,
  rating: "18",
  creator: "Vince Gilligan",
  cast: ["Bryan Cranston", "Aaron Paul"],
  genres: ["Drama", "Suspense"],
  averageRating: 9.5,
  reviewCount: 5,
  popularity: 99,
  seasons: [
    { id: "season_1", number: 1, title: "Temporada 1", episodes: [{ id: "ep_1", number: 1, title: "Piloto", durationMin: 58 }] },
  ],
  similar: [],
};

export const mockUser = {
  id: "user_1",
  name: "Ana Teste",
  email: "ana@exemplo.com",
  role: "USER",
  emailVerified: true,
  avatarUrl: null,
  createdAt: "2026-01-01T00:00:00.000Z",
};

export const mockAdmin = { ...mockUser, id: "admin_1", name: "Admin", email: "admin@cineverse.dev", role: "ADMIN" };

export const handlers = [
  http.get(`${API}/auth/me`, () => HttpResponse.json({ user: mockUser })),
  http.post(`${API}/auth/login`, async ({ request }) => {
    const body = (await request.json()) as { email: string; password: string };
    if (body.email === "ana@exemplo.com" && body.password === "Senha123") {
      return HttpResponse.json({ user: mockUser });
    }
    return HttpResponse.json({ error: "E-mail ou senha incorretos." }, { status: 401 });
  }),
  http.post(`${API}/auth/register`, async ({ request }) => {
    const body = (await request.json()) as { email: string };
    if (body.email === "duplicado@exemplo.com") {
      return HttpResponse.json({ error: "Já existe uma conta com este e-mail." }, { status: 409 });
    }
    return HttpResponse.json({ user: { ...mockUser, email: body.email } }, { status: 201 });
  }),
  http.post(`${API}/auth/logout`, () => HttpResponse.json({ ok: true })),
  http.get(`${API}/movies`, ({ request }) => {
    const url = new URL(request.url);
    const q = url.searchParams.get("q");
    const data = q && !mockMovie.title.toLowerCase().includes(q.toLowerCase()) ? [] : [mockMovie];
    return HttpResponse.json({ data, total: data.length, page: 1, limit: 20, totalPages: 1 });
  }),
  http.get(`${API}/movies/popular`, () => HttpResponse.json({ data: [mockMovie], source: "local" })),
  http.get(`${API}/movies/:id`, ({ params }) =>
    params.id === "movie_1" ? HttpResponse.json(mockMovie) : HttpResponse.json({ error: "Filme não encontrado." }, { status: 404 }),
  ),
  http.get(`${API}/movies/:id/reviews`, () => HttpResponse.json([])),
  http.post(`${API}/movies/:id/reviews`, () => HttpResponse.json({ id: "rev_1", userId: "user_1", movieId: "movie_1", rating: 9, comment: "Ótimo!" }, { status: 201 })),
  http.get(`${API}/series`, () => HttpResponse.json({ data: [], total: 0, page: 1, limit: 20, totalPages: 1 })),
  http.get(`${API}/series/:id`, ({ params }) =>
    params.id === "series_1" ? HttpResponse.json(mockSeries) : HttpResponse.json({ error: "Série não encontrada." }, { status: 404 }),
  ),
  http.get(`${API}/series/:id/reviews`, () => HttpResponse.json([])),
  http.get(`${API}/genres`, () => HttpResponse.json(["Ação", "Drama", "Ficção Científica"])),
  http.post(`${API}/favorites`, () => HttpResponse.json({ id: "fav_1" }, { status: 201 })),
  http.get(`${API}/favorites`, () => HttpResponse.json([])),
  http.get(`${API}/admin/stats`, () => HttpResponse.json({ users: 2, movies: 12, series: 6, reviews: 5, favorites: 3, topRated: [mockMovie] })),
  http.get(`${API}/admin/users`, () => HttpResponse.json([mockAdmin, mockUser])),
];

export const server = setupServer(...handlers);
