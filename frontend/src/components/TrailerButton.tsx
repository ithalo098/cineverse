export default function TrailerButton({ trailerUrl }: { trailerUrl?: string | null }) {
  if (!trailerUrl) return null;
  return (
    <a
      href={trailerUrl}
      target="_blank"
      rel="noreferrer"
      className="mt-5 inline-flex items-center gap-2 rounded-lg bg-red-600 px-6 py-3 text-base font-bold text-white shadow-lg shadow-red-950/50 transition hover:bg-red-500"
    >
      <span aria-hidden="true">▶</span> Assistir ao trailer
    </a>
  );
}
