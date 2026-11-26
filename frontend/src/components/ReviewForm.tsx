import { useState } from "react";
import { api, apiErrorMessage } from "../lib/api";

export default function ReviewForm({ movieId, seriesId, onSaved }: { movieId?: string; seriesId?: string; onSaved: () => void }) {
  const [rating, setRating] = useState(8);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      const path = movieId ? `/movies/${movieId}/reviews` : `/series/${seriesId}/reviews`;
      await api.post(path, { rating, comment: comment || undefined });
      setSuccess("Avaliação salva!");
      onSaved();
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  }

  return (
    <form onSubmit={submit} className="rounded-xl bg-zinc-900 p-4 ring-1 ring-zinc-800">
      <h3 className="font-semibold text-white">Sua avaliação</h3>
      <label className="mt-3 block text-sm text-zinc-300">
        Nota (1 a 10)
        <input type="number" min={1} max={10} value={rating} onChange={(e) => setRating(Number(e.target.value))} className="mt-1 w-24 rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-white focus:border-red-600 focus:outline-none" />
      </label>
      <label className="mt-3 block text-sm text-zinc-300">
        Comentário
        <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={3} maxLength={2000} placeholder="O que você achou?" className="mt-1 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-white placeholder:text-zinc-500 focus:border-red-600 focus:outline-none" />
      </label>
      {error && <p role="alert" className="mt-2 text-sm text-red-400">{error}</p>}
      {success && <p role="status" className="mt-2 text-sm text-green-400">{success}</p>}
      <button type="submit" className="mt-3 rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700">Salvar avaliação</button>
    </form>
  );
}
