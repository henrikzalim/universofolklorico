import { books, type Ornament } from "./books";

/**
 * ORDEM DE LEITURA: a linha do tempo segue a ordem desta lista.
 * Para reordenar, mova as linhas. Obras principais levam `main: true` e ficam
 * no tronco da linha; as demais são extras e saem dele como ramificações. Quando uma capa ficar pronta, coloque o
 * arquivo em public/livros/ e acrescente: cover: "livros/nome-do-arquivo.webp"
 */
export interface Reading {
  /** linha menor no alto da capa provisória (nome da coleção) */
  series?: string;
  title: string;
  note?: string;
  main?: boolean;
  cover?: string;
  color: string;
  ornament: Ornament;
}

const during = "Extra · durante os eventos de Projeto Folk-Lore";

export const readingOrder: Reading[] = [
  { title: "Os Filhos da Origem", note: "Extra · contos", color: "#8a6219", ornament: "sol" },
  { title: "A Guerra do Silêncio", note: "Extra", color: "#1c1412", ornament: "lua" },
  { main: true, title: books[0].title, note: books[0].genre, cover: books[0].coverImage, color: books[0].color, ornament: books[0].ornament },
  { series: "Dossiê Folk-Lore", title: "A Base Caeté", note: during, cover: "livros/dossie-folk-lore-base-caete-capa.webp", color: "#4d0812", ornament: "olho" },
  { series: "Crônicas Folk-Lore", title: "Ysani Sozinha", note: during, cover: "livros/ysani-sozinha-capa.webp", color: "#14392b", ornament: "pena" },
  { main: true, series: "Projeto Folk-Lore", title: "BREU", color: "#0f2d25", ornament: "estrela" },
  { main: true, series: "Projeto Folk-Lore", title: "FAGULHA", color: "#a1161d", ornament: "chama" },
];
