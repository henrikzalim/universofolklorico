import { useState } from "react";
import { AnimatePresence } from "motion/react";
import { Bookshelf } from "../components/Bookshelf";
import { BookPresentation } from "../components/BookPresentation";
import { SectionTitle } from "../components/Ornaments";
import { Reveal } from "../components/Reveal";
import { books } from "../data/books";

export function Books() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="page books-page">
      <SectionTitle title="Meus Livros" lead="Aproxime o cursor ou toque em uma lombada para ver a capa. Abra o volume para conhecer a história." />
      <Reveal><Bookshelf books={books} onOpen={(id) => setOpen(books.findIndex((b) => b.id === id))} /></Reveal>
      <AnimatePresence>
        {open !== null && (
          <BookPresentation key="pres" book={books[open]} index={open} total={books.length}
            onClose={() => setOpen(null)} onStep={(d) => setOpen((i) => (i! + d + books.length) % books.length)} />
        )}
      </AnimatePresence>
    </div>
  );
}
