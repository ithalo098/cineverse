// Dados de seed do CINEVERSE — catálogo inicial em português.
// Posters: as capas oficiais de cada título (TMDB, TVmaze e Wikipédia),
// embutidas no seed e verificadas uma a uma (HTTP 200) em 2026-12-01. O
// placeholder (picsum) só fica para título sem capa real cadastrada. As
// rotas ainda trocam placeholder pela capa real via posters.service.ts
// (iTunes/TVmaze, sem chave) para títulos que o admin cadastrar depois.
// A TMDB continua opcional para populares/top-rated. Nenhum preço ou
// credencial é inventado.
export const SEED_GENRES = [
  "Ação",
  "Aventura",
  "Comédia",
  "Drama",
  "Ficção Científica",
  "Romance",
  "Suspense",
  "Terror",
  "Animação",
  "Documentário",
];

export interface SeedMovie {
  title: string;
  synopsis: string;
  releaseYear: number;
  durationMin: number;
  rating: string;
  director: string;
  cast: string[];
  genres: string[];
  popularity: number;
  trailerUrl: string;
}

export interface SeedSeries {
  title: string;
  synopsis: string;
  startYear: number;
  endYear: number | null;
  rating: string;
  creator: string;
  cast: string[];
  genres: string[];
  popularity: number;
  trailerUrl: string;
  seasons: { number: number; title: string; episodes: { number: number; title: string; durationMin: number }[] }[];
}

const REAL_POSTERS: Record<string, string> = {
  "duna-parte-dois": "https://image.tmdb.org/t/p/w500/6izwz7rsy95ARzTR3poZ8H6c5pp.jpg",
  "o-poderoso-chefao": "https://image.tmdb.org/t/p/w500/y03tzUKvkRCYwJ5NWys4W4bnS9m.jpg",
  "interestelar": "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
  "parasita": "https://image.tmdb.org/t/p/w500/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg",
  "cidade-de-deus": "https://image.tmdb.org/t/p/w500/k7eYdWvhYQyRQoU2TB2A2Xu2TfD.jpg",
  "ainda-estou-aqui": "https://image.tmdb.org/t/p/w500/gZnsMbhCvhzAQlKaVpeFRHYjGyb.jpg",
  "o-senhor-dos-aneis": "https://upload.wikimedia.org/wikipedia/en/f/fb/Lord_Rings_Fellowship_Ring.jpg",
  "corra": "https://image.tmdb.org/t/p/w500/tFXcEccSQMf3lfhfXKSU9iRBpa3.jpg",
  "toy-story": "https://image.tmdb.org/t/p/w500/uXDfjJbdP4ijW5hWSBrPrlKpxab.jpg",
  "whiplash": "https://image.tmdb.org/t/p/w500/7fn624j5lj3xTme2SgiLCeuedmO.jpg",
  "tropa-de-elite": "https://upload.wikimedia.org/wikipedia/en/d/d7/Elite_Squad.png",
  "la-la-land": "https://image.tmdb.org/t/p/w500/uDO8zWDhfWwoFdKS4fzkUJt0Rf0.jpg",
  "vingadores-ultimato": "https://image.tmdb.org/t/p/w500/jtDv3lCnST0fZRvdYFwR5CVwK2x.jpg",
  "coringa": "https://image.tmdb.org/t/p/w500/udDclJoHjfjb8Ekgsd4FDteOkCU.jpg",
  "oppenheimer": "https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg",
  "matrix": "https://image.tmdb.org/t/p/w500/dXNAPwY7VrqMAo51EKhhCJfaGb5.jpg",
  "titanic": "https://image.tmdb.org/t/p/w500/9xjZS2rlVxm8SFx8kPC3aIGCOYQ.jpg",
  "a-origem": "https://image.tmdb.org/t/p/w500/ljsZTbVsrQSqZgWeep2B1QiDKuh.jpg",
  "breaking-bad": "https://static.tvmaze.com/uploads/images/original_untouched/501/1253519.jpg",
  "the-last-of-us": "https://static.tvmaze.com/uploads/images/original_untouched/563/1409008.jpg",
  "round-6": "https://static.tvmaze.com/uploads/images/original_untouched/576/1440521.jpg",
  "stranger-things": "https://static.tvmaze.com/uploads/images/original_untouched/595/1489169.jpg",
  "the-office": "https://static.tvmaze.com/uploads/images/original_untouched/481/1204342.jpg",
  "narcos": "https://static.tvmaze.com/uploads/images/original_untouched/498/1246087.jpg",
  "game-of-thrones": "https://static.tvmaze.com/uploads/images/original_untouched/498/1245274.jpg",
  "the-witcher": "https://static.tvmaze.com/uploads/images/original_untouched/594/1486674.jpg",
  "wandinha": "https://static.tvmaze.com/uploads/images/original_untouched/586/1466410.jpg",
};
const poster = (slug: string) => REAL_POSTERS[slug] ?? `https://picsum.photos/seed/cineverse-${slug}/500/750`;
const backdrop = (slug: string) => `https://picsum.photos/seed/cineverse-${slug}-bg/1280/720`;

export const SEED_MOVIES: (SeedMovie & { slug: string })[] = [
  { slug: "duna-parte-dois", trailerUrl: "https://www.youtube.com/watch?v=QqmbrvluQRA", title: "Duna: Parte Dois", synopsis: "Paul Atreides se une aos Fremen e inicia uma jornada de vingança contra os conspiradores que destruíram sua família, dividido entre o amor e o destino do universo.", releaseYear: 2024, durationMin: 166, rating: "14", director: "Denis Villeneuve", cast: ["Timothée Chalamet", "Zendaya", "Rebecca Ferguson"], genres: ["Ficção Científica", "Aventura"], popularity: 98 },
  { slug: "o-poderoso-chefao", trailerUrl: "https://www.youtube.com/watch?v=0v6MO0EB7UY", title: "O Poderoso Chefão", synopsis: "O patriarca de uma família mafiosa transfere o controle de seu império ao filho mais novo, em um retrato clássico sobre poder, lealdade e família.", releaseYear: 1972, durationMin: 175, rating: "16", director: "Francis Ford Coppola", cast: ["Marlon Brando", "Al Pacino", "James Caan"], genres: ["Drama", "Suspense"], popularity: 96 },
  { slug: "interestelar", trailerUrl: "https://www.youtube.com/watch?v=hHBsKHVLAYc", title: "Interestelar", synopsis: "Exploradores viajam por um buraco de minhoca em busca de um novo lar para a humanidade, enquanto o tempo e a distância testam os laços de uma família.", releaseYear: 2014, durationMin: 169, rating: "12", director: "Christopher Nolan", cast: ["Matthew McConaughey", "Anne Hathaway", "Jessica Chastain"], genres: ["Ficção Científica", "Drama", "Aventura"], popularity: 95 },
  { slug: "parasita", trailerUrl: "https://www.youtube.com/watch?v=4Ac7OI27DTQ", title: "Parasita", synopsis: "Uma família pobre se infiltra na vida de uma família rica, em uma sátira afiada sobre desigualdade social que vira um suspense imprevisível.", releaseYear: 2019, durationMin: 132, rating: "16", director: "Bong Joon-ho", cast: ["Song Kang-ho", "Lee Sun-kyun", "Cho Yeo-jeong"], genres: ["Drama", "Suspense", "Comédia"], popularity: 93 },
  { slug: "cidade-de-deus", trailerUrl: "https://www.youtube.com/watch?v=nBWtTrLxUjM", title: "Cidade de Deus", synopsis: "Na favela carioca, dois jovens seguem caminhos opostos — um vira fotógrafo, o outro, o traficante mais temido do bairro — em um retrato cru do Brasil.", releaseYear: 2002, durationMin: 130, rating: "16", director: "Fernando Meirelles", cast: ["Alexandre Rodrigues", "Leandro Firmino", "Phellipe Haagensen"], genres: ["Drama", "Ação"], popularity: 92 },
  { slug: "ainda-estou-aqui", trailerUrl: "https://www.youtube.com/watch?v=_NzqP0jmk3o", title: "Ainda Estou Aqui", synopsis: "Nos anos 1970, Eunice Paiva precisa reconstruir a vida da família após o desaparecimento do marido, Rubens, durante a ditadura militar.", releaseYear: 2024, durationMin: 136, rating: "14", director: "Walter Salles", cast: ["Fernanda Torres", "Selton Mello", "Fernanda Montenegro"], genres: ["Drama"], popularity: 94 },
  { slug: "o-senhor-dos-aneis", trailerUrl: "https://www.youtube.com/watch?v=0i86oM1nHjM", title: "O Senhor dos Anéis: A Sociedade do Anel", synopsis: "Um hobbit e seus companheiros partem em uma jornada para destruir o Um Anel e impedir que o Senhor do Escuro domine a Terra-média.", releaseYear: 2001, durationMin: 178, rating: "12", director: "Peter Jackson", cast: ["Elijah Wood", "Ian McKellen", "Viggo Mortensen"], genres: ["Aventura", "Ficção Científica"], popularity: 97 },
  { slug: "corra", trailerUrl: "https://www.youtube.com/watch?v=mDGV5UucTu8", title: "Corra!", synopsis: "Um jovem fotógrafo visita os pais da namorada em um fim de semana que revela um segredo perturbador por trás da hospitalidade da família.", releaseYear: 2017, durationMin: 104, rating: "16", director: "Jordan Peele", cast: ["Daniel Kaluuya", "Allison Williams", "Bradley Whitford"], genres: ["Terror", "Suspense"], popularity: 88 },
  { slug: "toy-story", trailerUrl: "https://www.youtube.com/watch?v=v-PjgYDrg70", title: "Toy Story", synopsis: "Os brinquedos de Andy ganham vida quando ninguém está olhando, e Woody precisa lidar com a chegada do novo brinquedo favorito, Buzz Lightyear.", releaseYear: 1995, durationMin: 81, rating: "L", director: "John Lasseter", cast: ["Tom Hanks", "Tim Allen", "Don Rickles"], genres: ["Animação", "Comédia", "Aventura"], popularity: 90 },
  { slug: "whiplash", trailerUrl: "https://www.youtube.com/watch?v=iTgk3WbTErk", title: "Whiplash: Em Busca da Perfeição", synopsis: "Um jovem baterista de jazz enfrenta um professor implacável em uma busca obsessiva pela perfeição — a qualquer custo.", releaseYear: 2014, durationMin: 106, rating: "14", director: "Damien Chazelle", cast: ["Miles Teller", "J.K. Simmons", "Melissa Benoist"], genres: ["Drama"], popularity: 91 },
  { slug: "tropa-de-elite", trailerUrl: "https://www.youtube.com/watch?v=_V_nZNWPYQk", title: "Tropa de Elite", synopsis: "O capitão Nascimento, do BOPE, prepara seu substituto enquanto enfrenta o tráfico e a corrupção no Rio de Janeiro às vésperas da visita do Papa.", releaseYear: 2007, durationMin: 115, rating: "18", director: "José Padilha", cast: ["Wagner Moura", "André Ramiro", "Caio Junqueira"], genres: ["Ação", "Drama"], popularity: 89 },
  { slug: "la-la-land", trailerUrl: "https://www.youtube.com/watch?v=0KpWc-cwQtY", title: "La La Land: Cantando Estações", synopsis: "Uma aspirante a atriz e um músico de jazz se apaixonam em Los Angeles enquanto perseguem seus sonhos em uma cidade que raramente perdoa.", releaseYear: 2016, durationMin: 128, rating: "12", director: "Damien Chazelle", cast: ["Ryan Gosling", "Emma Stone", "John Legend"], genres: ["Romance", "Comédia", "Drama"], popularity: 87 },
  { slug: "vingadores-ultimato", trailerUrl: "https://www.youtube.com/watch?v=PgrmbRID0eY", title: "Vingadores: Ultimato", synopsis: "Após o estalo de Thanos dizimar metade do universo, os Vingadores que restaram se reúnem para uma última missão: desfazer o estalo, custe o que custar.", releaseYear: 2019, durationMin: 181, rating: "12", director: "Anthony Russo, Joe Russo", cast: ["Robert Downey Jr.", "Chris Evans", "Mark Ruffalo"], genres: ["Ação", "Aventura", "Ficção Científica"], popularity: 97 },
  { slug: "coringa", trailerUrl: "https://www.youtube.com/watch?v=jfVTJm9NilA", title: "Coringa", synopsis: "Arthur Fleck, um comediante fracassado, tenta encontrar seu lugar em Gotham — e mergulha em uma espiral que transforma a cidade.", releaseYear: 2019, durationMin: 122, rating: "16", director: "Todd Phillips", cast: ["Joaquin Phoenix", "Robert De Niro", "Zazie Beetz"], genres: ["Drama", "Suspense"], popularity: 93 },
  { slug: "oppenheimer", trailerUrl: "https://www.youtube.com/watch?v=uYPbbksJxIg", title: "Oppenheimer", synopsis: "A história de J. Robert Oppenheimer, o físico que liderou a criação da primeira bomba atômica e mudou o mundo para sempre.", releaseYear: 2023, durationMin: 180, rating: "14", director: "Christopher Nolan", cast: ["Cillian Murphy", "Emily Blunt", "Robert Downey Jr."], genres: ["Drama", "Suspense"], popularity: 94 },
  { slug: "matrix", trailerUrl: "https://www.youtube.com/watch?v=nUEQNVV3Gfs", title: "Matrix", synopsis: "Neo, um hacker, descobre que a realidade em que vive é uma simulação criada por máquinas — e que ele pode ser o escolhido para libertar a humanidade.", releaseYear: 1999, durationMin: 136, rating: "14", director: "Lana Wachowski, Lilly Wachowski", cast: ["Keanu Reeves", "Laurence Fishburne", "Carrie-Anne Moss"], genres: ["Ação", "Ficção Científica"], popularity: 95 },
  { slug: "titanic", trailerUrl: "https://www.youtube.com/watch?v=cIJ8ma0kKtY", title: "Titanic", synopsis: "Jack, um artista pobre, e Rose, uma jovem da elite, se apaixonam a bordo do Titanic, o navio que o mundo acreditava impossível de afundar.", releaseYear: 1997, durationMin: 194, rating: "12", director: "James Cameron", cast: ["Leonardo DiCaprio", "Kate Winslet", "Billy Zane"], genres: ["Drama", "Romance"], popularity: 94 },
  { slug: "a-origem", trailerUrl: "https://www.youtube.com/watch?v=XLz6CRrberA", title: "A Origem", synopsis: "Cobb rouba segredos do subconsciente das pessoas enquanto elas dormem. Sua última missão é o inverso: plantar uma ideia na mente de alguém.", releaseYear: 2010, durationMin: 148, rating: "12", director: "Christopher Nolan", cast: ["Leonardo DiCaprio", "Joseph Gordon-Levitt", "Elliot Page"], genres: ["Ação", "Ficção Científica", "Suspense"], popularity: 93 },
];

export const SEED_SERIES: (SeedSeries & { slug: string })[] = [
  { slug: "breaking-bad", trailerUrl: "https://www.youtube.com/watch?v=XZ8daibM3AE", title: "Breaking Bad", synopsis: "Um professor de química com câncer terminal passa a fabricar metanfetamina para garantir o futuro da família — e descobre um talento perigoso para o crime.", startYear: 2008, endYear: 2013, rating: "18", creator: "Vince Gilligan", cast: ["Bryan Cranston", "Aaron Paul", "Anna Gunn"], genres: ["Drama", "Suspense"], popularity: 99, seasons: [{ number: 1, title: "Temporada 1", episodes: [{ number: 1, title: "Piloto", durationMin: 58 }, { number: 2, title: "O gato está no saco", durationMin: 48 }] }, { number: 2, title: "Temporada 2", episodes: [{ number: 1, title: "Sete e trinta e sete", durationMin: 47 }] }] },
  { slug: "the-last-of-us", trailerUrl: "https://www.youtube.com/watch?v=uLtkt8BonwM", title: "The Last of Us", synopsis: "Vinte anos após o colapso da civilização, Joel é contratado para escoltar Ellie, uma jovem que pode ser a chave para a cura da humanidade.", startYear: 2023, endYear: null, rating: "18", creator: "Craig Mazin, Neil Druckmann", cast: ["Pedro Pascal", "Bella Ramsey", "Anna Torv"], genres: ["Drama", "Ação", "Suspense"], popularity: 97, seasons: [{ number: 1, title: "Temporada 1", episodes: [{ number: 1, title: "Quando você está perdido na escuridão", durationMin: 81 }, { number: 2, title: "Infectados", durationMin: 53 }] }] },
  { slug: "round-6", trailerUrl: "https://www.youtube.com/watch?v=oqxAJKy0ii4", title: "Round 6", synopsis: "Centenas de pessoas endividadas aceitam competir em jogos infantis por um prêmio bilionário — sem saber que a derrota custa a vida.", startYear: 2021, endYear: null, rating: "16", creator: "Hwang Dong-hyuk", cast: ["Lee Jung-jae", "Jung Ho-yeon", "Park Hae-soo"], genres: ["Drama", "Suspense", "Ação"], popularity: 95, seasons: [{ number: 1, title: "Temporada 1", episodes: [{ number: 1, title: "Batatinha frita 1, 2, 3", durationMin: 60 }] }] },
  { slug: "stranger-things", trailerUrl: "https://www.youtube.com/watch?v=XWxyRG_tckY", title: "Stranger Things", synopsis: "O desaparecimento de um garoto em Hawkins revela experimentos secretos, uma dimensão sombria e uma garota com poderes extraordinários.", startYear: 2016, endYear: null, rating: "14", creator: "Irmãos Duffer", cast: ["Millie Bobby Brown", "Finn Wolfhard", "David Harbour"], genres: ["Ficção Científica", "Suspense", "Drama"], popularity: 96, seasons: [{ number: 1, title: "Temporada 1", episodes: [{ number: 1, title: "O desaparecimento de Will Byers", durationMin: 48 }] }] },
  { slug: "the-office", trailerUrl: "https://www.youtube.com/watch?v=tNcDHWpselE", title: "The Office", synopsis: "O cotidiano absurdo de um escritório de papel em Scranton, liderado pelo chefe mais inapropriado — e carismático — da TV.", startYear: 2005, endYear: 2013, rating: "12", creator: "Greg Daniels", cast: ["Steve Carell", "Rainn Wilson", "John Krasinski"], genres: ["Comédia"], popularity: 90, seasons: [{ number: 1, title: "Temporada 1", episodes: [{ number: 1, title: "Piloto", durationMin: 23 }] }] },
  { slug: "narcos", trailerUrl: "https://www.youtube.com/watch?v=RNWAKZzgbp4", title: "Narcos", synopsis: "A ascensão e a queda de Pablo Escobar e do cartel de Medellín, na mira dos agentes da DEA e do governo colombiano.", startYear: 2015, endYear: 2017, rating: "18", creator: "Chris Brancato", cast: ["Pedro Pascal", "Wagner Moura", "Boyd Holbrook"], genres: ["Drama", "Ação", "Suspense"], popularity: 89, seasons: [{ number: 1, title: "Temporada 1", episodes: [{ number: 1, title: "Descenso", durationMin: 57 }] }] },
  { slug: "game-of-thrones", trailerUrl: "https://www.youtube.com/watch?v=VKt6D5qHUsk", title: "Game of Thrones", synopsis: "Nove famílias nobres disputam o controle dos Sete Reinos de Westeros, enquanto um antigo inimigo desperta além da Muralha.", startYear: 2011, endYear: 2019, rating: "18", creator: "David Benioff, D. B. Weiss", cast: ["Emilia Clarke", "Kit Harington", "Peter Dinklage"], genres: ["Ação", "Aventura", "Drama"], popularity: 98, seasons: [{ number: 1, title: "Temporada 1", episodes: [{ number: 1, title: "O inverno está chegando", durationMin: 62 }, { number: 2, title: "A estrada do rei", durationMin: 56 }] }] },
  { slug: "the-witcher", trailerUrl: "https://www.youtube.com/watch?v=ndl1W4ltcmg", title: "The Witcher", synopsis: "Geralt de Rivia é um bruxo, caçador de monstros por profissão, que tenta encontrar seu lugar em um mundo onde as pessoas costumam ser piores que as feras.", startYear: 2019, endYear: null, rating: "16", creator: "Lauren Schmidt Hissrich", cast: ["Henry Cavill", "Anya Chalotra", "Freya Allan"], genres: ["Ação", "Aventura", "Drama"], popularity: 92, seasons: [{ number: 1, title: "Temporada 1", episodes: [{ number: 1, title: "O começo do fim", durationMin: 60 }, { number: 2, title: "Quatro marcos", durationMin: 60 }] }] },
  { slug: "wandinha", trailerUrl: "https://www.youtube.com/watch?v=jC1UClvq9i8", title: "Wandinha", synopsis: "Wandinha Addams chega à Escola Nunca Mais para dominar seus poderes psíquicos — e acaba no meio de um mistério de assassinatos que assombra a cidade.", startYear: 2022, endYear: null, rating: "16", creator: "Alfred Gough, Miles Millar", cast: ["Jenna Ortega", "Emma Myers", "Catherine Zeta-Jones"], genres: ["Comédia", "Suspense", "Terror"], popularity: 95, seasons: [{ number: 1, title: "Temporada 1", episodes: [{ number: 1, title: "Piloto", durationMin: 45 }] }] },
];

export function posterUrl(slug: string) { return poster(slug); }
export function backdropUrl(slug: string) { return backdrop(slug); }

export const SEED_USERS = [
  { name: "Administrador", email: "admin@cineverse.dev", password: "Admin123!", role: "ADMIN" as const },
  { name: "Usuário Demo", email: "usuario@cineverse.dev", password: "Usuario123!", role: "USER" as const },
];
