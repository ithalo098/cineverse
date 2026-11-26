import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api, apiErrorMessage, type Review } from "../lib/api";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [name, setName] = useState(user?.name ?? "");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const reviews = useQuery({ queryKey: ["my-reviews"], queryFn: async () => (await api.get<Review[]>("/reviews/mine")).data });

  async function saveProfile(e: FormEvent) {
    e.preventDefault();
    setError(""); setMessage("");
    try {
      const { data } = await api.patch("/auth/me", { name });
      queryClient.setQueryData(["me"], data.user);
      setMessage("Perfil atualizado!");
    } catch (err) { setError(apiErrorMessage(err)); }
  }

  async function changePassword(e: FormEvent) {
    e.preventDefault();
    setError(""); setMessage("");
    try {
      const { data } = await api.post<{ message: string }>("/auth/change-password", { currentPassword, newPassword });
      setMessage(data.message);
      setCurrentPassword("");
      setNewPassword("");
    } catch (err) { setError(apiErrorMessage(err)); }
  }

  async function deleteReview(id: string) {
    await api.delete(`/reviews/${id}`);
    queryClient.invalidateQueries({ queryKey: ["my-reviews"] });
  }

  if (!user) return null;
  return (
    <div>
      <h1 className="text-2xl font-bold text-white sm:text-3xl">Meu perfil</h1>
      <p className="mt-1 text-sm text-zinc-400">{user.email} · {user.role === "ADMIN" ? "Administrador" : "Usuário"} · Conta criada em {new Date(user.createdAt).toLocaleDateString("pt-BR")}</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <form onSubmit={saveProfile} className="rounded-xl bg-zinc-900 p-6 ring-1 ring-zinc-800">
          <h2 className="font-semibold text-white">Dados do perfil</h2>
          <label className="mt-4 block text-sm text-zinc-300">
            Nome
            <input value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-white focus:border-red-600 focus:outline-none" />
          </label>
          {message && <p role="status" className="mt-3 text-sm text-green-400">{message}</p>}
          {error && <p role="alert" className="mt-3 text-sm text-red-400">{error}</p>}
          <button type="submit" className="mt-4 rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700">Salvar</button>
        </form>

        <form onSubmit={changePassword} className="rounded-xl bg-zinc-900 p-6 ring-1 ring-zinc-800">
          <h2 className="font-semibold text-white">Alterar senha</h2>
          <label className="mt-4 block text-sm text-zinc-300">
            Senha atual
            <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="mt-1 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-white focus:border-red-600 focus:outline-none" />
          </label>
          <label className="mt-3 block text-sm text-zinc-300">
            Nova senha
            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="mt-1 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-white focus:border-red-600 focus:outline-none" />
          </label>
          <button type="submit" className="mt-4 rounded-md bg-zinc-800 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-700">Alterar senha</button>
        </form>
      </div>

      <section className="mt-8">
        <h2 className="text-xl font-bold text-white">Minhas avaliações</h2>
        <div className="mt-4 space-y-3">
          {(reviews.data ?? []).length === 0 && <p className="text-sm text-zinc-400">Você ainda não avaliou nenhum título. <Link to="/catalogo" className="text-red-400 hover:underline">Explorar catálogo</Link></p>}
          {(reviews.data ?? []).map((r) => (
            <article key={r.id} className="flex items-start justify-between gap-4 rounded-xl bg-zinc-900 p-4 ring-1 ring-zinc-800">
              <div>
                <p className="text-sm font-semibold text-white">★ {r.rating}/10</p>
                {r.comment && <p className="mt-1 text-sm text-zinc-300">{r.comment}</p>}
                <p className="mt-1 text-xs text-zinc-500">{new Date(r.createdAt).toLocaleDateString("pt-BR")}</p>
              </div>
              <button onClick={() => deleteReview(r.id)} className="rounded-md bg-zinc-800 px-3 py-1.5 text-xs text-red-400 hover:bg-zinc-700">Excluir</button>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
