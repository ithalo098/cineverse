// Dados de seed do CINEVERSE — catálogo inicial em português.
// Posters: imagens de placeholder determinísticas (picsum, por seed). Em
// execução normal, as rotas trocam o placeholder pela capa real via
// posters.service.ts (iTunes/TVmaze, sem chave); sem internet, o placeholder
// fica. A TMDB continua opcional para populares/top-rated. Nenhum preço ou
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

const poster = (slug: string) => `https://picsum.photos/seed/cineverse-${slug}/500/750`;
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
];

export const SEED_SERIES: (SeedSeries & { slug: string })[] = [
  { slug: "breaking-bad", trailerUrl: "https://www.youtube.com/watch?v=XZ8daibM3AE", title: "Breaking Bad", synopsis: "Um professor de química com câncer terminal passa a fabricar metanfetamina para garantir o futuro da família — e descobre um talento perigoso para o crime.", startYear: 2008, endYear: 2013, rating: "18", creator: "Vince Gilligan", cast: ["Bryan Cranston", "Aaron Paul", "Anna Gunn"], genres: ["Drama", "Suspense"], popularity: 99, seasons: [{ number: 1, title: "Temporada 1", episodes: [{ number: 1, title: "Piloto", durationMin: 58 }, { number: 2, title: "O gato está no saco", durationMin: 48 }] }, { number: 2, title: "Temporada 2", episodes: [{ number: 1, title: "Sete e trinta e sete", durationMin: 47 }] }] },
  { slug: "the-last-of-us", trailerUrl: "https://www.youtube.com/watch?v=uLtkt8BonwM", title: "The Last of Us", synopsis: "Vinte anos após o colapso da civilização, Joel é contratado para escoltar Ellie, uma jovem que pode ser a chave para a cura da humanidade.", startYear: 2023, endYear: null, rating: "18", creator: "Craig Mazin, Neil Druckmann", cast: ["Pedro Pascal", "Bella Ramsey", "Anna Torv"], genres: ["Drama", "Ação", "Suspense"], popularity: 97, seasons: [{ number: 1, title: "Temporada 1", episodes: [{ number: 1, title: "Quando você está perdido na escuridão", durationMin: 81 }, { number: 2, title: "Infectados", durationMin: 53 }] }] },
  { slug: "round-6", trailerUrl: "https://www.youtube.com/watch?v=oqxAJKy0ii4", title: "Round 6", synopsis: "Centenas de pessoas endividadas aceitam competir em jogos infantis por um prêmio bilionário — sem saber que a derrota custa a vida.", startYear: 2021, endYear: null, rating: "16", creator: "Hwang Dong-hyuk", cast: ["Lee Jung-jae", "Jung Ho-yeon", "Park Hae-soo"], genres: ["Drama", "Suspense", "Ação"], popularity: 95, seasons: [{ number: 1, title: "Temporada 1", episodes: [{ number: 1, title: "Batatinha frita 1, 2, 3", durationMin: 60 }] }] },
  { slug: "stranger-things", trailerUrl: "https://www.youtube.com/watch?v=XWxyRG_tckY", title: "Stranger Things", synopsis: "O desaparecimento de um garoto em Hawkins revela experimentos secretos, uma dimensão sombria e uma garota com poderes extraordinários.", startYear: 2016, endYear: null, rating: "14", creator: "Irmãos Duffer", cast: ["Millie Bobby Brown", "Finn Wolfhard", "David Harbour"], genres: ["Ficção Científica", "Suspense", "Drama"], popularity: 96, seasons: [{ number: 1, title: "Temporada 1", episodes: [{ number: 1, title: "O desaparecimento de Will Byers", durationMin: 48 }] }] },
  { slug: "the-office", trailerUrl: "https://www.youtube.com/watch?v=tNcDHWpselE", title: "The Office", synopsis: "O cotidiano absurdo de um escritório de papel em Scranton, liderado pelo chefe mais inapropriado — e carismático — da TV.", startYear: 2005, endYear: 2013, rating: "12", creator: "Greg Daniels", cast: ["Steve Carell", "Rainn Wilson", "John Krasinski"], genres: ["Comédia"], popularity: 90, seasons: [{ number: 1, title: "Temporada 1", episodes: [{ number: 1, title: "Piloto", durationMin: 23 }] }] },
  { slug: "narcos", trailerUrl: "https://www.youtube.com/watch?v=RNWAKZzgbp4", title: "Narcos", synopsis: "A ascensão e a queda de Pablo Escobar e do cartel de Medellín, na mira dos agentes da DEA e do governo colombiano.", startYear: 2015, endYear: 2017, rating: "18", creator: "Chris Brancato", cast: ["Pedro Pascal", "Wagner Moura", "Boyd Holbrook"], genres: ["Drama", "Ação", "Suspense"], popularity: 89, seasons: [{ number: 1, title: "Temporada 1", episodes: [{ number: 1, title: "Descenso", durationMin: 57 }] }] },
];

export function posterUrl(slug: string) { return poster(slug); }
export function backdropUrl(slug: string) { return backdrop(slug); }

export const SEED_USERS = [
  { name: "Administrador", email: "admin@cineverse.dev", password: "Admin123!", role: "ADMIN" as const },
  { name: "Usuário Demo", email: "usuario@cineverse.dev", password: "Usuario123!", role: "USER" as const },
];
