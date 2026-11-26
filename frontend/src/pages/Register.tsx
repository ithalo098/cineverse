import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiErrorMessage } from "../lib/api";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(name, email, password);
      navigate("/", { replace: true });
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-2xl font-bold text-white">Criar sua conta</h1>
      <p className="mt-1 text-sm text-zinc-400">Senha com no mínimo 8 caracteres, incluindo maiúscula, minúscula e número.</p>
      <form onSubmit={submit} className="mt-6 space-y-4 rounded-xl bg-zinc-900 p-6 ring-1 ring-zinc-800">
        <label className="block text-sm text-zinc-300">
          Nome
          <input required minLength={2} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className="mt-1 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-white focus:border-red-600 focus:outline-none" />
        </label>
        <label className="block text-sm text-zinc-300">
          E-mail
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" className="mt-1 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-white focus:border-red-600 focus:outline-none" />
        </label>
        <label className="block text-sm text-zinc-300">
          Senha
          <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" className="mt-1 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-white focus:border-red-600 focus:outline-none" />
        </label>
        {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
        <button type="submit" disabled={loading} className="w-full rounded-md bg-red-600 px-4 py-2.5 font-semibold text-white hover:bg-red-700 disabled:opacity-50">
          {loading ? "Criando conta..." : "Criar conta"}
        </button>
        <p className="text-center text-sm text-zinc-400">
          Já tem conta? <Link to="/login" className="text-red-400 hover:underline">Entrar</Link>
        </p>
      </form>
    </div>
  );
}
