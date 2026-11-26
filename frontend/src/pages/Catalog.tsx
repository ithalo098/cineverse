import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api, type Movie, type Paginated, type Series } from "../lib/api";
import MovieCard from "../components/MovieCard";

export default function Catalog() {
  const [params, setParams] = useSearchParams();
  const tipo = params.get("tipo") ?? "filmes";
  const [q, setQ] = useState(params.get("q") ?? "");
  const [genre, setGenre] = useState(params.get("genre") ?? "");
  const [year, setYear] = useState(params.get("year") ?? "");
  const [rating, setRating] = useState(params.get("rating") ?? "");
  const [sort, setSort] = useState(params.get("sort") ?? "popularity");
  const [page, setPage] = useState(1);

  useEffect(() => { setQ(params.get("q") ?? ""); }, [params]);

  const queryKey = ["catalog", tipo, q, genre, year, rating, sort, page];
  const movies = useQuery({
    queryKey,
    enabled: tipo !== "series",
    queryFn: async () => {
      const sp = new URLSearchParams({ page: String(page), limit: "20", sort });
      if (q) sp.set("q", q);
      if (genre) sp.set("genre", genre);
      if (year) sp.set("year", year);
      if (rating) sp.set("rating", rating);
      return (await api.get<Paginated<Movie>>(`/movies?${sp}`)).data;
    },
  });
  const series = useQuery({
    queryKey,
    enabled: tipo === "series",
    queryFn: async () => {
      const sp = new URLSearchParams({ page: String(page), limit: "20", sort });
      if (q) sp.set("q", q);
      if (genre) sp.set("genre", genre);
      if (year) sp.set("year", year);
      if (rating) sp.set("rating", rating);
      return (await api.get<Paginated<Series>>(`/series?${sp}`)).data;
    },
  });
  const genres = useQuery({ queryKey: ["genres"], queryFn: async () => (await api.get<string[]>("/genres")).data });

  const data = tipo === "series" ? series.data : movies.data;
  const isPending = tipo === "series" ? series.isPending : movies.isPending;
  const isError = tipo === "series" ? series.isError : movies.isError;

  function setTipo(t: string) {
    setParams(t === "series" ? { tipo: "series" } : {});
    setPage(1);
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-white sm:text-3xl">Catálogo</h1>
      <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Tipo de conteúdo">
        <button onClick={() => setTipo("filmes")} className={`rounded-full px-4 py-2 text-sm font-medium ${tipo !== "series" ? "bg-red-600 text-white" : "bg-zinc-800 text-zinc-300"}`}>Filmes</button>
        <button onClick={() => setTipo("series")} className={`rounded-full px-4 py-2 text-sm font-medium ${tipo === "series" ? "bg-red-600 text-white" : "bg-zinc-800 text-zinc-300"}`}>Séries</button>
      </div>

      <div className="mt-4 grid gap-3 rounded-xl bg-zinc-900 p-4 ring-1 ring-zinc-800 sm:grid-cols-2 lg:grid-cols-5">
        <label className="text-sm text-zinc-300">
          Pesquisa
          <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Título, ator, diretor..." className="mt-1 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-white placeholder:text-zinc-500 focus:border-red-600 focus:outline-none" />
        </label>
        <label className="text-sm text-zinc-300">
          Gênero
          <select value={genre} onChange={(e) => { setGenre(e.target.value); setPage(1); }} className="mt-1 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-white focus:border-red-600 focus:outline-none">
            <option value="">Todos</option>
            {(genres.data ?? []).map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </label>
        <label className="text-sm text-zinc-300">
          Ano
          <input type="number" value={year} onChange={(e) => { setYear(e.target.value); setPage(1); }} placeholder="Ex.: 2024" className="mt-1 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-white placeholder:text-zinc-500 focus:border-red-600 focus:outline-none" />
        </label>
        <label className="text-sm text-zinc-300">
          Classificação
          <select value={rating} onChange={(e) => { setRating(e.target.value); setPage(1); }} className="mt-1 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-white focus:border-red-600 focus:outline-none">
            <option value="">Todas</option>
            {["L", "10", "12", "14", "16", "18"].map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </label>
        <label className="text-sm text-zinc-300">
          Ordenar por
          <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }} className="mt-1 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-white focus:border-red-600 focus:outline-none">
            <option value="popularity">Popularidade</option>
            <option value="title">Título (A–Z)</option>
            <option value="release">Lançamento</option>
            <option value="rating">Avaliação</option>
          </select>
        </label>
      </div>

      {isPending && <p className="mt-8 text-center text-zinc-400">Carregando...</p>}
      {isError && <p role="alert" className="mt-8 rounded-md bg-red-950 p-4 text-sm text-red-300">Não foi possível carregar o catálogo.</p>}
      {data && data.total === 0 && (
        <div className="mt-8 rounded-xl bg-zinc-900 p-8 text-center ring-1 ring-zinc-800">
          <p className="text-lg font-semibold text-white">Nenhum resultado encontrado</p>
          <p className="mt-1 text-sm text-zinc-400">Tente outra pesquisa ou remova os filtros aplicados.</p>
        </div>
      )}
      {data && data.total > 0 && (
        <>
          <p className="mt-6 text-sm text-zinc-400">{data.total} {data.total === 1 ? "resultado" : "resultados"}</p>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {(data.data as (Movie | Series)[]).map((item) => <MovieCard key={item.id} item={item} />)}
          </div>
          <div className="mt-6 flex items-center justify-center gap-3">
            <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-md bg-zinc-800 px-4 py-2 text-sm text-white disabled:opacity-40">Anterior</button>
            <span className="text-sm text-zinc-400">Página {data.page} de {data.totalPages}</span>
            <button disabled={page >= data.totalPages} onClick={() => setPage(page + 1)} className="rounded-md bg-zinc-800 px-4 py-2 text-sm text-white disabled:opacity-40">Próxima</button>
          </div>
        </>
      )}
    </div>
  );
}
