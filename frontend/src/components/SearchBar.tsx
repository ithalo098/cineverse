import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";

export default function SearchBar() {
  const [q, setQ] = useState("");
  const navigate = useNavigate();

  function submit(e: FormEvent) {
    e.preventDefault();
    navigate(`/catalogo?q=${encodeURIComponent(q.trim())}`);
  }

  return (
    <form onSubmit={submit} role="search" className="flex items-center">
      <label htmlFor="busca" className="sr-only">Pesquisar filmes e séries</label>
      <input
        id="busca"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Buscar filmes, séries, atores..."
        className="w-44 rounded-l-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-red-600 focus:outline-none sm:w-56"
      />
      <button type="submit" aria-label="Pesquisar" className="rounded-r-md bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700">
        Buscar
      </button>
    </form>
  );
}
