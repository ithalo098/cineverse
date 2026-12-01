export function extractYouTubeId(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname === "youtu.be") return u.pathname.slice(1) || null;
    if (u.hostname.endsWith("youtube.com")) {
      if (u.pathname === "/watch") return u.searchParams.get("v");
      const m = u.pathname.match(/^\/embed\/([\w-]+)/);
      if (m) return m[1];
    }
    return null;
  } catch {
    return null;
  }
}

export default function TrailerPlayer({ trailerUrl, title }: { trailerUrl?: string | null; title: string }) {
  const id = trailerUrl ? extractYouTubeId(trailerUrl) : null;
  if (!id) return null;
  return (
    <section className="mt-10">
      <h2 className="text-xl font-bold text-white">Trailer</h2>
      <div className="mt-4 overflow-hidden rounded-xl ring-1 ring-zinc-800">
        <iframe
          className="aspect-video w-full"
          src={`https://www.youtube-nocookie.com/embed/${id}`}
          title={`Trailer de ${title}`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
    </section>
  );
}
