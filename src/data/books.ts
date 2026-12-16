/**
 * ESTANTE: cada objeto desta lista é um livro. Para publicar um título, edite o
 * objeto (ou acrescente outro); a estante cria novas prateleiras sozinha.
 *
 * Imagens reais: coloque os arquivos em public/livros/ e informe, por exemplo,
 *   coverImage: "livros/minha-capa.webp"   (proporção 2:3)
 *   spineImage: "livros/minha-lombada.webp"
 */
export type Ornament = "sol" | "lua" | "folha" | "olho" | "chama" | "pena" | "onda" | "estrela";

export interface Book {
  id: string;
  volume: string;
  title: string;
  genre?: string;
  synopsis?: string;
  story?: string;
  edition?: { editora?: string; ano?: string; paginas?: string; formato?: string; isbn?: string };
  buyUrl?: string;
  coverImage?: string;
  spineImage?: string;
  /** lombada só para a estante (fundo sem texto; título e autor em HTML por cima) */
  spineShelf?: string;
  backImage?: string;
  /** proporções largura/altura das imagens, para o livro não distorcer nem cortar */
  coverRatio?: number;
  spineRatio?: number;
  // aparência da encadernação
  color: string;
  material: "couro" | "tecido";
  ornament: Ornament;
  height: number; // px
  thickness: number; // px
}

type Look = [string, Book["material"], Ornament, number, number];
const looks: Look[] = [
  ["#7c0f1b", "couro", "sol", 318, 58],
  ["#14392b", "tecido", "folha", 296, 46],
  ["#4d0812", "couro", "lua", 334, 66],
  ["#8a6219", "tecido", "pena", 286, 42],
  ["#a1161d", "couro", "chama", 308, 52],
  ["#1c1412", "couro", "olho", 324, 56],
  ["#1d5b41", "couro", "onda", 302, 50],
  ["#5e1020", "tecido", "estrela", 290, 44],
  ["#8e2415", "couro", "folha", 328, 60],
  ["#0f2d25", "couro", "sol", 312, 54],
  ["#6b4a1c", "couro", "lua", 298, 48],
  ["#6f0b22", "tecido", "olho", 320, 56],
];
const romans = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

// Volumes reservados. Substitua cada um pelos dados reais da obra.
export const books: Book[] = looks.map(([color, material, ornament, height, thickness], i) => ({
  id: `volume-${i + 1}`,
  volume: romans[i],
  title: `Livro ${romans[i]}`,
  color, material, ornament, height, thickness,
}));

// LIVRO I
books[0] = {
  ...books[0],
  title: "Projeto Folk-Lore",
  genre: "Fantasia Urbana",
  synopsis: [
    "O folclore é real, e está enjaulado.",
    "Eles os chamam de Lores, não como seres, como números. Criaturas arrancadas das sombras dos mitos e trancafiadas em uma base subterrânea, onde o governo diz protegê-las. Mentira. Eles estudam, treinam, moldam os Lores como armas de guerra. Um exército oculto, pronto para ser usado.",
    "Marina nunca deveria ter se envolvido, mas, quando cruzou olhares com um deles, descobriu que algumas chamas não podem ser contidas.",
    "Há algo selvagem naquela conexão. É fogo, fúria, insurreição.",
    "Entre São Paulo e Recife, o sussurro da revolta se espalha. Os Lores não serão mais marionetes. As lendas foram esquecidas, acorrentadas e violentadas por um mundo que as teme.",
    "Mas mitos não morrem. Eles dormem.",
    "E agora, a lenda vai queimar o mundo.",
  ].join("\n"),
  edition: { formato: "16 × 23 cm", isbn: "978-65-01-46699-6" },
  buyUrl: "https://a.co/d/07EiBbUg",
  coverImage: "livros/projeto-folk-lore-capa.webp",
  spineImage: "livros/projeto-folk-lore-lombada.webp",
  backImage: "livros/projeto-folk-lore-contracapa.webp",
  coverRatio: 853 / 1298,
  spineRatio: 130 / 1298,
  color: "#1d3320",
  height: 340,
};

// Títulos da ordem de leitura (Universo) que também ficam no Acervo.
// Detalhes (sinopse, edição, compra) ficam em branco por enquanto.
const acervo: [number, Partial<Book>][] = [
  [1, { title: "Os Filhos da Origem", color: "#8a6219", ornament: "sol" }],
  [2, { title: "A Guerra do Silêncio", color: "#1c1412", ornament: "lua" }],
  [3, {
    title: "Dossiê Folk-Lore: A Base Caeté", color: "#4d0812", ornament: "olho",
    coverImage: "livros/dossie-folk-lore-base-caete-capa.webp",
    spineImage: "livros/dossie-folk-lore-base-caete-lombada.webp",
    spineShelf: "livros/dossie-folk-lore-base-caete-lombada-estante.webp",
    backImage: "livros/dossie-folk-lore-base-caete-contracapa.webp",
    coverRatio: 860 / 1298, spineRatio: 49 / 1298,
  }],
  [4, {
    title: "Crônicas Folk-Lore: Ysani Sozinha", color: "#14392b", ornament: "pena",
    coverImage: "livros/ysani-sozinha-capa.webp",
    spineImage: "livros/ysani-sozinha-lombada.webp",
    backImage: "livros/ysani-sozinha-contracapa.webp",
    spineShelf: "livros/ysani-sozinha-lombada-estante.webp",
    coverRatio: 852 / 1298, spineRatio: 48 / 1298,
  }],
  [5, { title: "Projeto Folk-Lore: BREU", color: "#0f2d25", ornament: "estrela" }],
  [6, { title: "Projeto Folk-Lore: FAGULHA", color: "#a1161d", ornament: "chama" }],
];
for (const [i, data] of acervo) books[i] = { ...books[i], ...data };
