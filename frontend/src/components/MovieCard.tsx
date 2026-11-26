import { Link } from "react-router-dom";
import type { Movie, Series } from "../lib/api";

type Item = (Movie & { type?: "movie" }) | (Series & { type?: "series" });

function isSeries(item: Item): item is Series & { type?: "series" } {
  return "startYear" in item || (item as { type?: string }).type === "series";
}

export default function MovieCard({ item }: { item: Item }) {
  const series = isSeries(item);
  const year = series ? item.startYear : (item as Movie).releaseYear;
  const href = series ? `/series/${item.id}` : `/filmes/${item.id}`;
  return (
    <Link to={href} className="group block overflow-hidden rounded-xl bg-zinc-900 ring-1 ring-zinc-800 transition hover:ring-red-600 focus:outline-none focus:ring-2 focus:ring-red-600">
      <div className="aspect-[2/3] overflow-hidden bg-zinc-800">
        {item.posterUrl ? (
          <img src={item.posterUrl} alt={`Pôster de ${item.title}`} loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
        ) : (
          <div className="flex h-full w-full items-center justify-center p-4 text-center text-sm text-zinc-400">{item.title}</div>
        )}
      </div>
      <div className="p-3">
        <h3 className="line-clamp-1 text-sm font-semibold text-white">{item.title}</h3>
        <p className="mt-1 text-xs text-zinc-400">
          {year ?? "—"} {item.rating ? `· ${item.rating}` : ""} {item.averageRating > 0 ? `· ★ ${item.averageRating.toFixed(1)}` : ""}
        </p>
        <p className="mt-1 line-clamp-1 text-xs text-zinc-500">{item.genres.join(" · ")}</p>
      </div>
    </Link>
  );
}
