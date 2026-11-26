import { useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api, apiErrorMessage, type Movie, type Series, type User } from "../lib/api";

interface Stats {
  users: number;
  movies: number;
  series: number;
  reviews: number;
  favorites: number;
  topRated: Movie[];
}

export default function Admin() {
  const queryClient = useQueryClient();
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const stats = useQuery({ queryKey: ["admin-stats"], queryFn: async () => (await api.get<Stats>("/admin/stats")).data });
  const users = useQuery({ queryKey: ["admin-users"], queryFn: async () => (await api.get<User[]>("/admin/users")).data });
  const movies = useQuery({ queryKey: ["admin-movies"], queryFn: async () => (await api.get<{ data: Movie[] }>("/movies?limit=100")).data });

  const [title, setTitle] = useState("");
  const [synopsis, setSynopsis] = useState("");
  const [releaseYear, setReleaseYear] = useState("");
  const [durationMin, setDurationMin] = useState("");
  const [director, setDirector] = useState("");
  const [genres, setGenres] = useState("");

  async function createMovie(e: FormEvent) {
    e.preventDefault();
    setError(""); setMessage("");
    try {
      await api.post("/movies", {
        title, synopsis, director,
        releaseYear: releaseYear ? Number(releaseYear) : undefined,
        durationMin: durationMin ? Number(durationMin) : undefined,
        genres: genres.split(",").map((g) => g.trim()).filter(Boolean),
        cast: [],
      });
      setMessage("Filme cadastrado!");
      setTitle(""); setSynopsis(""); setReleaseYear(""); setDurationMin(""); setDirector(""); setGenres("");
      queryClient.invalidateQueries({ queryKey: ["admin-movies"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    } catch (err) { setError(apiErrorMessage(err)); }
  }

  async function deleteMovie(id: string, titleName: string) {
    if (!window.confirm(`Excluir "${titleName}"?`)) return;
    await api.delete(`/movies/${id}`);
    queryClient.invalidateQueries({ queryKey: ["admin-movies"] });
    queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-white sm:text-3xl">Painel administrativo</h1>
      <p className="mt-1 text-sm text-zinc-400">Somente administradores veem esta página.</p>

      {stats.data && (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-5">
          {[
            ["Usuários", stats.data.users],
            ["Filmes", stats.data.movies],
            ["Séries", stats.data.series],
            ["Avaliações", stats.data.reviews],
            ["Favoritos", stats.data.favorites],
          ].map(([label, value]) => (
            <div key={label as string} className="rounded-xl bg-zinc-900 p-4 ring-1 ring-zinc-800">
              <p className="text-2xl font-black text-white">{value}</p>
              <p className="text-sm text-zinc-400">{label}</p>
            </div>
          ))}
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <form onSubmit={createMovie} className="rounded-xl bg-zinc-900 p-6 ring-1 ring-zinc-800">
          <h2 className="font-semibold text-white">Cadastrar filme</h2>
          <div className="mt-4 space-y-3">
            <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Título" className="w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-white placeholder:text-zinc-500 focus:border-red-600 focus:outline-none" />
            <textarea value={synopsis} onChange={(e) => setSynopsis(e.target.value)} placeholder="Sinopse" rows={3} className="w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-white placeholder:text-zinc-500 focus:border-red-600 focus:outline-none" />
            <div className="grid grid-cols-2 gap-3">
              <input type="number" value={releaseYear} onChange={(e) => setReleaseYear(e.target.value)} placeholder="Ano" className="rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-white placeholder:text-zinc-500 focus:border-red-600 focus:outline-none" />
              <input type="number" value={durationMin} onChange={(e) => setDurationMin(e.target.value)} placeholder="Duração (min)" className="rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-white placeholder:text-zinc-500 focus:border-red-600 focus:outline-none" />
            </div>
            <input value={director} onChange={(e) => setDirector(e.target.value)} placeholder="Diretor" className="w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-white placeholder:text-zinc-500 focus:border-red-600 focus:outline-none" />
            <input value={genres} onChange={(e) => setGenres(e.target.value)} placeholder="Gêneros (separados por vírgula)" className="w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-white placeholder:text-zinc-500 focus:border-red-600 focus:outline-none" />
          </div>
          {error && <p role="alert" className="mt-3 text-sm text-red-400">{error}</p>}
          {message && <p role="status" className="mt-3 text-sm text-green-400">{message}</p>}
          <button type="submit" className="mt-4 rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700">Cadastrar filme</button>
        </form>

        <div className="rounded-xl bg-zinc-900 p-6 ring-1 ring-zinc-800">
          <h2 className="font-semibold text-white">Usuários</h2>
          <ul className="mt-4 space-y-2">
            {(users.data ?? []).map((u) => (
              <li key={u.id} className="flex items-center justify-between gap-2 text-sm">
                <span className="text-zinc-200">{u.name} <span className="text-zinc-500">({u.email})</span></span>
                <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${u.role === "ADMIN" ? "bg-violet-600 text-white" : "bg-zinc-800 text-zinc-300"}`}>{u.role}</span>
              </li>
            ))}
          </ul>
          <h2 className="mt-6 font-semibold text-white">Filmes (gerenciar)</h2>
          <ul className="mt-4 max-h-64 space-y-2 overflow-y-auto">
            {(movies.data?.data ?? []).map((m: Movie) => (
              <li key={m.id} className="flex items-center justify-between gap-2 text-sm">
                <span className="text-zinc-200">{m.title} <span className="text-zinc-500">({m.releaseYear})</span></span>
                <button onClick={() => deleteMovie(m.id, m.title)} className="rounded-md bg-zinc-800 px-2 py-1 text-xs text-red-400 hover:bg-zinc-700">Excluir</button>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-zinc-500">Séries: gerenciamento completo de séries, temporadas e moderação de avaliações está no backend (/api/series e /api/reviews/:id) e entra no painel na próxima iteração.</p>
        </div>
      </div>

      {stats.data && stats.data.topRated.length > 0 && (
        <section className="mt-8">
          <h2 className="font-semibold text-white">Filmes mais bem avaliados</h2>
          <ul className="mt-3 space-y-1 text-sm text-zinc-300">
            {stats.data.topRated.map((m: Movie) => <li key={m.id}>{m.title} — ★ {m.averageRating.toFixed(1)} ({m.reviewCount} avaliações)</li>)}
          </ul>
        </section>
      )}
      <p className="mt-4 text-xs text-zinc-500">Séries cadastradas: {stats.data?.series ?? "—"}</p>
    </div>
  );
}
