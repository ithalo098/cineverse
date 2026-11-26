import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { api, apiErrorMessage } from "../lib/api";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [step, setStep] = useState<"request" | "reset">("request");

  async function requestReset(e: FormEvent) {
    e.preventDefault();
    setError("");
    try {
      const { data } = await api.post<{ message: string; devResetToken?: string }>("/auth/forgot-password", { email });
      setMessage(data.message);
      if (data.devResetToken) {
        setToken(data.devResetToken);
        setStep("reset");
      }
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  }

  async function reset(e: FormEvent) {
    e.preventDefault();
    setError("");
    try {
      const { data } = await api.post<{ message: string }>("/auth/reset-password", { token, password });
      setMessage(data.message);
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-2xl font-bold text-white">Recuperar senha</h1>
      <p className="mt-1 text-sm text-zinc-400">Informe seu e-mail para receber as instruções de redefinição.</p>
      {step === "request" ? (
        <form onSubmit={requestReset} className="mt-6 space-y-4 rounded-xl bg-zinc-900 p-6 ring-1 ring-zinc-800">
          <label className="block text-sm text-zinc-300">
            E-mail
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-white focus:border-red-600 focus:outline-none" />
          </label>
          {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
          {message && <p role="status" className="text-sm text-green-400">{message}</p>}
          <button type="submit" className="w-full rounded-md bg-red-600 px-4 py-2.5 font-semibold text-white hover:bg-red-700">Enviar instruções</button>
          <p className="text-center text-sm text-zinc-400"><Link to="/login" className="text-red-400 hover:underline">Voltar ao login</Link></p>
        </form>
      ) : (
        <form onSubmit={reset} className="mt-6 space-y-4 rounded-xl bg-zinc-900 p-6 ring-1 ring-zinc-800">
          <p className="text-sm text-zinc-400">Em ambiente de desenvolvimento, o token de redefinição foi preenchido automaticamente. Em produção, ele chega por e-mail.</p>
          <label className="block text-sm text-zinc-300">
            Nova senha
            <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-white focus:border-red-600 focus:outline-none" />
          </label>
          {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
          {message && <p role="status" className="text-sm text-green-400">{message}</p>}
          <button type="submit" className="w-full rounded-md bg-red-600 px-4 py-2.5 font-semibold text-white hover:bg-red-700">Redefinir senha</button>
          <p className="text-center text-sm text-zinc-400"><Link to="/login" className="text-red-400 hover:underline">Ir para o login</Link></p>
        </form>
      )}
    </div>
  );
}
