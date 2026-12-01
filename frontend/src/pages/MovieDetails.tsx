import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api, apiErrorMessage, type Movie, type Review } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import MovieCard from "../components/MovieCard";
import ReviewForm from "../components/ReviewForm";
import FavoriteButton from "../components/FavoriteButton";
import TrailerButton from "../components/TrailerButton";
import WebPlayerButton from "../components/WebPlayerButton";
import TrailerPlayer from "../components/TrailerPlayer";

export default function MovieDetails() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const movie = useQuery({ queryKey: ["movie", id], queryFn: async () => (await api.get<Movie>(`/movies/${id}`)).data });
  const reviews = useQuery({ queryKey: ["movie-reviews", id], queryFn: async () => (await api.get<Review[]>(`/movies/${id}/reviews`)).data });

  async function addWatchlist() {
    setError(""); setMessage("");
    try {
      await api.post("/watchlist", { movieId: id });
      setMessage("Adicionado à sua lista!");
    } catch (err) { setError(apiErrorMessage(err)); }
  }
  function refresh() {
    queryClient.invalidateQueries({ queryKey: ["movie", id] });
    queryClient.invalidateQueries({ queryKey: ["movie-reviews", id] });
  }

  if (movie.isPending) return <p className="p-8 text-center text-zinc-400">Carregando...</p>;
  if (movie.isError || !movie.data) return <p role="alert" className="rounded-md bg-red-950 p-4 text-sm text-red-300">Filme não encontrado.</p>;
  const m = movie.data;

  return (
    <div>
      <div className="grid gap-6 md:grid-cols-[300px_1fr]">
        <div>
          {m.posterUrl ? <img src={m.posterUrl} alt={`Pôster de ${m.title}`} className="w-full rounded-xl ring-1 ring-zinc-800" /> : <div className="flex aspect-[2/3] items-center justify-center rounded-xl bg-zinc-800 p-4 text-center text-zinc-400">{m.title}</div>}
        </div>
        <div>
          <h1 className="text-3xl font-black text-white">{m.title}</h1>
          <p className="mt-2 text-sm text-zinc-400">
            {m.releaseYear ?? "—"} {m.durationMin ? `· ${m.durationMin} min` : ""} {m.rating ? `· Classificação ${m.rating}` : ""} {m.averageRating > 0 ? `· ★ ${m.averageRating.toFixed(1)} (${m.reviewCount} ${m.reviewCount === 1 ? "avaliação" : "avaliações"})` : ""}
          </p>
          <p className="mt-2 text-sm text-zinc-300">{m.genres.join(" · ")}</p>
          <p className="mt-4 leading-relaxed text-zinc-200">{m.synopsis ?? "Sinopse não disponível."}</p>
          {m.director && <p className="mt-4 text-sm text-zinc-300"><strong className="text-white">Direção:</strong> {m.director}</p>}
          {m.cast.length > 0 && <p className="mt-1 text-sm text-zinc-300"><strong className="text-white">Elenco:</strong> {m.cast.join(", ")}</p>}
          <TrailerButton trailerUrl={m.trailerUrl} />
          <WebPlayerButton />
          <div className="mt-6 flex flex-wrap gap-3">
            <FavoriteButton movieId={id} />
            <button onClick={addWatchlist} disabled={!user} className="rounded-md bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-50">+ Minha lista</button>
            {!user && <Link to="/login" className="self-center text-sm text-red-400 hover:underline">Entre para favoritar e avaliar</Link>}
          </div>
          {message && <p role="status" className="mt-3 text-sm text-green-400">{message}</p>}
          {error && <p role="alert" className="mt-3 text-sm text-red-400">{error}</p>}
        </div>
      </div>

      <TrailerPlayer trailerUrl={m.trailerUrl} title={m.title} />

      <section className="mt-10">
        <h2 className="text-xl font-bold text-white">Avaliações</h2>
        {user && <div className="mt-4"><ReviewForm movieId={id} onSaved={refresh} /></div>}
        <div className="mt-4 space-y-3">
          {(reviews.data ?? []).length === 0 && <p className="text-sm text-zinc-400">Ainda não há avaliações. Seja a primeira pessoa a avaliar!</p>}
          {(reviews.data ?? []).map((r) => (
            <article key={r.id} className="rounded-xl bg-zinc-900 p-4 ring-1 ring-zinc-800">
              <p className="text-sm font-semibold text-white">★ {r.rating}/10</p>
              {r.comment && <p className="mt-1 text-sm text-zinc-300">{r.comment}</p>}
              <p className="mt-1 text-xs text-zinc-500">{new Date(r.createdAt).toLocaleDateString("pt-BR")}</p>
            </article>
          ))}
        </div>
      </section>

      {m.similar && m.similar.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 text-xl font-bold text-white">Filmes semelhantes</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {m.similar.map((s) => <MovieCard key={s.id} item={s} />)}
          </div>
        </section>
      )}
    </div>
  );
}
