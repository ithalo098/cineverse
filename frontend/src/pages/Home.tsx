import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { api, type Movie, type Paginated, type Series } from "../lib/api";
import MovieCard from "../components/MovieCard";

function Section({ title, children, to }: { title: string; children: React.ReactNode; to?: string }) {
  return (
    <section className="mt-10">
      <div className="mb-4 flex items-baseline justify-between">
        <h2 className="text-xl font-bold text-white sm:text-2xl">{title}</h2>
        {to && <Link to={to} className="text-sm font-medium text-red-500 hover:text-red-400">Ver todos →</Link>}
      </div>
      {children}
    </section>
  );
}

function Row({ items }: { items: (Movie | Series)[] }) {
  if (items.length === 0) return <p className="text-sm text-zinc-400">Nenhum título por aqui ainda.</p>;
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {items.map((item) => <MovieCard key={item.id} item={item} />)}
    </div>
  );
}

export default function Home() {
  const movies = useQuery({ queryKey: ["movies", "home"], queryFn: async () => (await api.get<Paginated<Movie>>("/movies?limit=10&sort=popularity")).data });
  const topRated = useQuery({ queryKey: ["movies", "top"], queryFn: async () => (await api.get<Paginated<Movie>>("/movies?limit=5&sort=rating")).data });
  const series = useQuery({ queryKey: ["series", "home"], queryFn: async () => (await api.get<Paginated<Series>>("/series?limit=10&sort=popularity")).data });
  const genres = useQuery({ queryKey: ["genres"], queryFn: async () => (await api.get<string[]>("/genres")).data });

  const featured = movies.data?.data[0];
  const loading = movies.isPending || series.isPending;

  return (
    <div>
      {featured && (
        <section className="relative overflow-hidden rounded-2xl bg-zinc-900">
          {featured.backdropUrl && <img src={featured.backdropUrl} alt="" className="h-64 w-full object-cover opacity-60 sm:h-96" />}
          <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black via-black/60 to-transparent p-6 sm:p-10">
            <p className="text-xs font-bold uppercase tracking-widest text-red-500">Destaque da semana</p>
            <h1 className="mt-2 max-w-2xl text-3xl font-black text-white sm:text-5xl">{featured.title}</h1>
            <p className="mt-3 line-clamp-2 max-w-2xl text-sm text-zinc-300 sm:text-base">{featured.synopsis}</p>
            <div className="mt-4 flex gap-3">
              <Link to={`/filmes/${featured.id}`} className="rounded-md bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700">Ver detalhes</Link>
              <Link to="/catalogo" className="rounded-md bg-zinc-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-zinc-700">Explorar catálogo</Link>
            </div>
          </div>
        </section>
      )}

      {loading && <p className="mt-10 text-center text-zinc-400">Carregando catálogo...</p>}
      {movies.isError && <p role="alert" className="mt-10 rounded-md bg-red-950 p-4 text-sm text-red-300">Não foi possível carregar o catálogo. Verifique se o backend está rodando (npm run dev:backend).</p>}

      <Section title="Filmes populares" to="/catalogo"><Row items={movies.data?.data ?? []} /></Section>
      <Section title="Mais bem avaliados" to="/catalogo?sort=rating"><Row items={topRated.data?.data ?? []} /></Section>
      <Section title="Séries populares" to="/catalogo?tipo=series"><Row items={series.data?.data ?? []} /></Section>

      <Section title="Categorias">
        <div className="flex flex-wrap gap-2">
          {(genres.data ?? []).map((g) => (
            <Link key={g} to={`/catalogo?genre=${encodeURIComponent(g)}`} className="rounded-full border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm text-zinc-200 hover:border-red-600 hover:text-white">{g}</Link>
          ))}
          {(genres.data ?? []).length === 0 && <p className="text-sm text-zinc-400">Nenhuma categoria disponível.</p>}
        </div>
      </Section>
    </div>
  );
}
