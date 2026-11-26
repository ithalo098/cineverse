import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import SearchBar from "./SearchBar";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-md px-3 py-2 text-sm font-medium transition ${isActive ? "bg-zinc-800 text-white" : "text-zinc-300 hover:bg-zinc-800 hover:text-white"}`;

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-800 bg-black/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3">
        <Link to="/" className="text-2xl font-black tracking-tight text-red-600">
          CINE<span className="text-violet-500">VERSE</span>
        </Link>
        <nav className="flex flex-wrap items-center gap-1" aria-label="Navegação principal">
          <NavLink to="/" className={linkClass} end>Início</NavLink>
          <NavLink to="/catalogo" className={linkClass}>Catálogo</NavLink>
          <NavLink to="/catalogo?tipo=series" className={linkClass}>Séries</NavLink>
          {user && <NavLink to="/favoritos" className={linkClass}>Favoritos</NavLink>}
          {user && <NavLink to="/minha-lista" className={linkClass}>Minha Lista</NavLink>}
          {user?.role === "ADMIN" && <NavLink to="/admin" className={linkClass}>Admin</NavLink>}
        </nav>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <SearchBar />
          {user ? (
            <>
              <Link to="/perfil" className="rounded-md bg-zinc-800 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-700">
                {user.name.split(" ")[0]}
              </Link>
              <button onClick={handleLogout} className="rounded-md border border-zinc-700 px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-800">
                Sair
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="rounded-md px-3 py-2 text-sm font-medium text-zinc-200 hover:bg-zinc-800">Entrar</Link>
              <Link to="/cadastro" className="rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700">Criar conta</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
