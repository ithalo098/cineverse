import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiErrorMessage } from "../lib/api";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      navigate((location.state as { from?: string })?.from ?? "/", { replace: true });
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-2xl font-bold text-white">Entrar no CINEVERSE</h1>
      <p className="mt-1 text-sm text-zinc-400">Acesse sua conta de qualquer dispositivo ou rede.</p>
      <form onSubmit={submit} className="mt-6 space-y-4 rounded-xl bg-zinc-900 p-6 ring-1 ring-zinc-800">
        <label className="block text-sm text-zinc-300">
          E-mail
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" className="mt-1 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-white focus:border-red-600 focus:outline-none" />
        </label>
        <label className="block text-sm text-zinc-300">
          Senha
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" className="mt-1 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-white focus:border-red-600 focus:outline-none" />
        </label>
        {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
        <button type="submit" disabled={loading} className="w-full rounded-md bg-red-600 px-4 py-2.5 font-semibold text-white hover:bg-red-700 disabled:opacity-50">
          {loading ? "Entrando..." : "Entrar"}
        </button>
        <p className="text-center text-sm text-zinc-400">
          <Link to="/recuperar-senha" className="text-red-400 hover:underline">Esqueci minha senha</Link>
          {" · "}
          <Link to="/cadastro" className="text-red-400 hover:underline">Criar conta</Link>
        </p>
        <p className="rounded-md bg-zinc-800 p-3 text-xs text-zinc-400">
          Conta de demonstração (seed): <strong className="text-zinc-200">admin@cineverse.dev</strong> / Admin123! — ou <strong className="text-zinc-200">usuario@cineverse.dev</strong> / Usuario123!
        </p>
      </form>
    </div>
  );
}
