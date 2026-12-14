import type { Ornament } from "./books";

/** ARQUIVO DO UNIVERSO: acrescente fichas em `entries` de cada categoria. */
export interface Entry { name: string; kind?: string; text?: string; image?: string }
export interface Category {
  id: string; label: string; ornament: Ornament; intro: string;
  /** posição do marcador no mapa, em % */
  at: [number, number];
  entries: Entry[];
  /** campos sugeridos para as fichas ainda em branco */
  fields: string[];
}

export const categories: Category[] = [
  { id: "personagens", label: "Personagens", ornament: "pena", at: [27, 36], entries: [],
    intro: "Quem caminha por estas histórias.", fields: ["Origem", "Ofício", "Segredo"] },
  { id: "criaturas", label: "Criaturas", ornament: "olho", at: [68, 28], entries: [],
    intro: "O que espreita na mata, na água e no escuro.", fields: ["Habitat", "Sinais", "Como evitar"] },
  { id: "lugares", label: "Lugares", ornament: "folha", at: [48, 62], entries: [],
    intro: "Os territórios onde os contos acontecem.", fields: ["Região", "Quem vive ali", "Acesso"] },
  { id: "mitologias", label: "Mitologias", ornament: "sol", at: [76, 58], entries: [],
    intro: "As crenças, origens e leis deste mundo.", fields: ["Origem", "Rito", "Proibição"] },
  { id: "historias", label: "Histórias", ornament: "lua", at: [24, 72], entries: [],
    intro: "Contos, crônicas e registros do arquivo.", fields: ["Época", "Narrador", "Ligação com os livros"] },
];
