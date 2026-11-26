import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { api, type Movie, type Series } from "../lib/api";
import MovieCard from "../components/MovieCard";

interface WatchItem {
  id: string;
  type: "movie" | "series";
  watched: boolean;
  movie?: Movie;
  series?: Series;
}

export default function Watchlist() {
  const queryClient = useQueryClient();
  const list = useQuery({ queryKey: ["watchlist"], queryFn: async () => (await api.get<WatchItem[]>("/watchlist")).data });

  async function refresh() { queryClient.invalidateQueries({ queryKey: ["watchlist"] }); }

  async function remove(item: WatchItem) {
    const params = item.type === "movie" ? { movieId: item.movie?.id } : { seriesId: item.series?.id };
    await api.delete("/watchlist", { params });
    refresh();
  }

  async function toggleWatched(item: WatchItem) {
    const body = item.type === "movie" ? { movieId: item.movie?.id, watched: !item.watched } : { seriesId: item.series?.id, watched: !item.watched };
    await api.patch("/watchlist/watched", body);
    refresh();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-white sm:text-3xl">Minha lista</h1>
      <p className="mt-1 text-sm text-zinc-400">Títulos que você quer assistir — marque como assistido quando terminar.</p>
      {list.isPending && <p className="mt-6 text-zinc-400">Carregando...</p>}
      {list.data && list.data.length === 0 && (
        <div className="mt-6 rounded-xl bg-zinc-900 p-8 text-center ring-1 ring-zinc-800">
          <p className="font-semibold text-white">Sua lista está vazia</p>
          <p className="mt-1 text-sm text-zinc-400">Adicione filmes e séries para assistir depois.</p>
          <Link to="/catalogo" className="mt-4 inline-block rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700">Explorar catálogo</Link>
        </div>
      )}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {(list.data ?? []).map((item) => {
          const title = item.type === "movie" ? item.movie! : item.series!;
          return (
            <div key={item.id} className="relative">
              <MovieCard item={title} />
              {item.watched && <span className="absolute left-2 top-2 rounded-full bg-green-600 px-2 py-1 text-xs font-semibold text-white">Assistido ✓</span>}
              <div className="mt-2 flex gap-2">
                <button onClick={() => toggleWatched(item)} className="flex-1 rounded-md bg-zinc-800 px-2 py-1.5 text-xs font-medium text-white hover:bg-zinc-700">
                  {item.watched ? "Marcar não assistido" : "Marcar assistido"}
                </button>
                <button onClick={() => remove(item)} className="rounded-md bg-zinc-800 px-2 py-1.5 text-xs text-red-400 hover:bg-zinc-700">Remover</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
