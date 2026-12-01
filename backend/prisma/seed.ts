import { PrismaClient } from "@prisma/client";
import { SEED_GENRES, SEED_MOVIES, SEED_SERIES, SEED_USERS, posterUrl, backdropUrl } from "../src/lib/seed-data";
import { hashPassword } from "../src/lib/password";

const prisma = new PrismaClient();

async function main(): Promise<void> {
  // 1. Garante os géneros e lê os ids REAIS do banco.
  // O seed antigo usava `connect` pelo nome do género; no CI isso falhava
  // com P2003 (FK _MovieGenres_A_fkey) no primeiro movie.create. Ligar
  // pelo id, depois de reler os géneros do banco, elimina essa ambiguidade.
  const genreIds = new Map<string, string>();
  for (const name of SEED_GENRES) {
    const g = await prisma.genre.upsert({ where: { name }, update: {}, create: { name } });
    genreIds.set(name, g.id);
  }
  const persisted = await prisma.genre.findMany({ where: { name: { in: SEED_GENRES } } });
  for (const g of persisted) genreIds.set(g.name, g.id);
  if (persisted.length !== SEED_GENRES.length) {
    throw new Error(`Seed abortado: só ${persisted.length} de ${SEED_GENRES.length} géneros existem no banco.`);
  }
  const genreConnect = (names: string[]) =>
    names.map((name) => {
      const id = genreIds.get(name);
      if (!id) throw new Error(`Género do seed não encontrado no banco: ${name}`);
      return { id };
    });

  for (const u of SEED_USERS) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: { name: u.name, email: u.email, passwordHash: await hashPassword(u.password), role: u.role, emailVerified: true },
    });
  }
  for (const m of SEED_MOVIES) {
    const existing = await prisma.movie.findFirst({ where: { title: m.title } });
    if (!existing) {
      await prisma.movie.create({
        data: {
          title: m.title, synopsis: m.synopsis, posterUrl: posterUrl(m.slug), backdropUrl: backdropUrl(m.slug),
          trailerUrl: m.trailerUrl,
          releaseYear: m.releaseYear, durationMin: m.durationMin, rating: m.rating, director: m.director,
          cast: m.cast, popularity: m.popularity,
          genres: { connect: genreConnect(m.genres) },
        },
      });
    } else {
      // Banco já semeado: preenche o que falta sem apagar o que o admin já cadastrou.
      const data: { trailerUrl?: string; posterUrl?: string } = {};
      if (!existing.trailerUrl) data.trailerUrl = m.trailerUrl;
      if (existing.posterUrl?.includes("picsum.photos")) data.posterUrl = posterUrl(m.slug);
      if (Object.keys(data).length > 0) {
        await prisma.movie.update({ where: { id: existing.id }, data });
      }
    }
  }
  for (const s of SEED_SERIES) {
    let created = await prisma.series.findFirst({ where: { title: s.title } });
    if (!created) {
      created = await prisma.series.create({
        data: {
          title: s.title, synopsis: s.synopsis, posterUrl: posterUrl(s.slug), backdropUrl: backdropUrl(s.slug),
          trailerUrl: s.trailerUrl,
          startYear: s.startYear, endYear: s.endYear, rating: s.rating, creator: s.creator,
          cast: s.cast, popularity: s.popularity,
          genres: { connect: genreConnect(s.genres) },
        },
      });
    } else {
      // Banco já semeado: preenche o que falta sem apagar o que o admin já cadastrou.
      const data: { trailerUrl?: string; posterUrl?: string } = {};
      if (!created.trailerUrl) data.trailerUrl = s.trailerUrl;
      if (created.posterUrl?.includes("picsum.photos")) data.posterUrl = posterUrl(s.slug);
      if (Object.keys(data).length > 0) {
        await prisma.series.update({ where: { id: created.id }, data });
      }
    }
    for (const season of s.seasons) {
      const createdSeason = await prisma.season.upsert({
        where: { seriesId_number: { seriesId: created.id, number: season.number } },
        update: {},
        create: { seriesId: created.id, number: season.number, title: season.title, releaseYear: s.startYear },
      });
      for (const ep of season.episodes) {
        await prisma.episode.upsert({
          where: { seasonId_number: { seasonId: createdSeason.id, number: ep.number } },
          update: {},
          create: { seasonId: createdSeason.id, number: ep.number, title: ep.title, durationMin: ep.durationMin },
        });
      }
    }
  }
  console.log("Seed concluído: 18 filmes, 9 séries, 2 usuários (admin@cineverse.dev / usuario@cineverse.dev).");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
