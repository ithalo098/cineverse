import { useState } from "react";
import { api, apiErrorMessage } from "../lib/api";
import { useAuth } from "../context/AuthContext";

export default function FavoriteButton({ movieId, seriesId }: { movieId?: string; seriesId?: string }) {
  const { user } = useAuth();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function add() {
    setError("");
    setMessage("");
    try {
      await api.post("/favorites", movieId ? { movieId } : { seriesId });
      setMessage("Adicionado aos favoritos!");
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  }

  return (
    <span className="inline-flex flex-col gap-1">
      <button onClick={add} disabled={!user} aria-label="Adicionar aos favoritos" className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50">
        ♥ Favoritar
      </button>
      {message && <span role="status" className="text-sm text-green-400">{message}</span>}
      {error && <span role="alert" className="text-sm text-red-400">{error}</span>}
    </span>
  );
}
