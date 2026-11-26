import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { api, type Movie, type Series } from "../lib/api";
import MovieCard from "../components/MovieCard";

interface FavItem {
  id: string;
  type: "movie" | "series";
  movie?: Movie;
  series?: Series;
}

export default function Favorites() {
  const queryClient = useQueryClient();
  const favs = useQuery({ queryKey: ["favorites"], queryFn: async () => (await api.get<FavItem[]>("/favorites")).data });

  async function remove(item: FavItem) {
    const params = item.type === "movie" ? { movieId: item.movie?.id } : { seriesId: item.series?.id };
    await api.delete("/favorites", { params });
    queryClient.invalidateQueries({ queryKey: ["favorites"] });
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-white sm:text-3xl">Meus favoritos</h1>
      {favs.isPending && <p className="mt-6 text-zinc-400">Carregando...</p>}
      {favs.data && favs.data.length === 0 && (
        <div className="mt-6 rounded-xl bg-zinc-900 p-8 text-center ring-1 ring-zinc-800">
          <p className="font-semibold text-white">Você ainda não tem favoritos</p>
          <p className="mt-1 text-sm text-zinc-400">Explore o catálogo e toque em “Favoritar” nos títulos que você ama.</p>
          <Link to="/catalogo" className="mt-4 inline-block rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700">Explorar catálogo</Link>
        </div>
      )}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {(favs.data ?? []).map((item) => {
          const title = item.type === "movie" ? item.movie! : item.series!;
          return (
            <div key={item.id} className="relative">
              <MovieCard item={title} />
              <button onClick={() => remove(item)} className="absolute right-2 top-2 rounded-full bg-black/80 px-2 py-1 text-xs text-white hover:bg-red-600" aria-label={`Remover ${title.title} dos favoritos`}>
                Remover
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
