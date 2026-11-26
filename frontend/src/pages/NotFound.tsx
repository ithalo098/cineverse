import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <p className="text-6xl font-black text-red-600">404</p>
      <h1 className="mt-4 text-2xl font-bold text-white">Página não encontrada</h1>
      <p className="mt-2 text-zinc-400">A página que você procurou não existe ou foi movida.</p>
      <Link to="/" className="mt-6 inline-block rounded-md bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700">Voltar para o início</Link>
    </div>
  );
}
