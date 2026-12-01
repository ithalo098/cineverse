import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api, apiErrorMessage, type Review, type Series } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import MovieCard from "../components/MovieCard";
import ReviewForm from "../components/ReviewForm";
import FavoriteButton from "../components/FavoriteButton";
import TrailerButton from "../components/TrailerButton";
import WebPlayerButton from "../components/WebPlayerButton";
import TrailerPlayer from "../components/TrailerPlayer";

export default function SeriesDetails() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const serie = useQuery({ queryKey: ["series", id], queryFn: async () => (await api.get<Series>(`/series/${id}`)).data });
  const reviews = useQuery({ queryKey: ["series-reviews", id], queryFn: async () => (await api.get<Review[]>(`/series/${id}/reviews`)).data });

  async function addWatchlist() {
    setError(""); setMessage("");
    try { await api.post("/watchlist", { seriesId: id }); setMessage("Adicionada à sua lista!"); }
    catch (err) { setError(apiErrorMessage(err)); }
  }
  function refresh() {
    queryClient.invalidateQueries({ queryKey: ["series", id] });
    queryClient.invalidateQueries({ queryKey: ["series-reviews", id] });
  }

  if (serie.isPending) return <p className="p-8 text-center text-zinc-400">Carregando...</p>;
  if (serie.isError || !serie.data) return <p role="alert" className="rounded-md bg-red-950 p-4 text-sm text-red-300">Série não encontrada.</p>;
  const s = serie.data;

  return (
    <div>
      <div className="grid gap-6 md:grid-cols-[300px_1fr]">
        <div>
          {s.posterUrl ? <img src={s.posterUrl} alt={`Pôster de ${s.title}`} className="w-full rounded-xl ring-1 ring-zinc-800" /> : <div className="flex aspect-[2/3] items-center justify-center rounded-xl bg-zinc-800 p-4 text-center text-zinc-400">{s.title}</div>}
        </div>
        <div>
          <h1 className="text-3xl font-black text-white">{s.title}</h1>
          <p className="mt-2 text-sm text-zinc-400">
            {s.startYear ?? "—"}{s.endYear ? ` – ${s.endYear}` : " – presente"} {s.rating ? `· Classificação ${s.rating}` : ""} {s.averageRating > 0 ? `· ★ ${s.averageRating.toFixed(1)} (${s.reviewCount} ${s.reviewCount === 1 ? "avaliação" : "avaliações"})` : ""}
          </p>
          <p className="mt-2 text-sm text-zinc-300">{s.genres.join(" · ")}</p>
          <p className="mt-4 leading-relaxed text-zinc-200">{s.synopsis ?? "Sinopse não disponível."}</p>
          {s.creator && <p className="mt-4 text-sm text-zinc-300"><strong className="text-white">Criação:</strong> {s.creator}</p>}
          {s.cast.length > 0 && <p className="mt-1 text-sm text-zinc-300"><strong className="text-white">Elenco:</strong> {s.cast.join(", ")}</p>}
          <TrailerButton trailerUrl={s.trailerUrl} />
          <WebPlayerButton />
          <div className="mt-6 flex flex-wrap gap-3">
            <FavoriteButton seriesId={id} />
            <button onClick={addWatchlist} disabled={!user} className="rounded-md bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-50">+ Minha lista</button>
            {!user && <Link to="/login" className="self-center text-sm text-red-400 hover:underline">Entre para favoritar e avaliar</Link>}
          </div>
          {message && <p role="status" className="mt-3 text-sm text-green-400">{message}</p>}
          {error && <p role="alert" className="mt-3 text-sm text-red-400">{error}</p>}
        </div>
      </div>

      <TrailerPlayer trailerUrl={s.trailerUrl} title={s.title} />

      {s.seasons && s.seasons.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-bold text-white">Temporadas e episódios</h2>
          <div className="mt-4 space-y-4">
            {s.seasons.map((season) => (
              <div key={season.id} className="rounded-xl bg-zinc-900 p-4 ring-1 ring-zinc-800">
                <h3 className="font-semibold text-white">Temporada {season.number}{season.title ? ` — ${season.title}` : ""}</h3>
                <ul className="mt-2 space-y-1">
                  {season.episodes.map((ep) => (
                    <li key={ep.id} className="text-sm text-zinc-300">
                      <span className="font-medium text-white">{ep.number}.</span> {ep.title} {ep.durationMin ? <span className="text-zinc-500">· {ep.durationMin} min</span> : ""}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mt-10">
        <h2 className="text-xl font-bold text-white">Avaliações</h2>
        {user && <div className="mt-4"><ReviewForm seriesId={id} onSaved={refresh} /></div>}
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

      {s.similar && s.similar.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 text-xl font-bold text-white">Séries semelhantes</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {s.similar.map((x) => <MovieCard key={x.id} item={{ ...x, type: "series" }} />)}
          </div>
        </section>
      )}
    </div>
  );
}
