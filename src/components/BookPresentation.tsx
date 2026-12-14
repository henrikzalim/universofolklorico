import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import type { Book } from "../data/books";
import { Book360 } from "./Book360";
import { Corners, Flourish } from "./Ornaments";

const pending = "A definir";
export function BookPresentation({ book, index, total, onClose, onStep }: { book: Book; index: number; total: number; onClose: () => void; onStep: (d: number) => void }) {
  const still = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const actions = useRef({ onClose, onStep }); actions.current = { onClose, onStep };

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    document.documentElement.classList.add("locked");
    box.current?.querySelector<HTMLElement>(".close")?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") actions.current.onClose();
      if (e.key === "ArrowRight") actions.current.onStep(1);
      if (e.key === "ArrowLeft") actions.current.onStep(-1);
      if (e.key === "Tab") {
        const f = [...box.current!.querySelectorAll<HTMLElement>('button,a[href],[tabindex="0"]')];
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", key);
    return () => { window.removeEventListener("keydown", key); document.documentElement.classList.remove("locked"); previous?.focus({ preventScroll: true }); };
  }, []);

  const info = book.edition ?? {};
  const ease = [0.22, 0.7, 0.2, 1] as const;

  return (
    <motion.div className="overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }} onClick={onClose}>
      <motion.div ref={box} className="spread" role="dialog" aria-modal="true" aria-labelledby="pres-title" onClick={(e) => e.stopPropagation()}
        initial={still ? false : { y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1, transitionEnd: { transform: "none" } }} exit={still ? undefined : { y: 40, opacity: 0 }} transition={{ duration: 0.7, ease }}>
        <div className="leaf-left" style={{ "--c": book.color } as React.CSSProperties}>
          <Book360 key={book.id} book={book} />
        </div>
        <motion.article key={book.id + "p"} className="leaf-right" initial={still ? false : { rotateY: -38, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} transition={{ duration: 0.85, ease, delay: 0.1 }}>
          <Corners />
          <p className="folio">Volume {book.volume} · {book.genre ?? "gênero a definir"}</p>
          <h2 id="pres-title">{book.title}</h2>
          <Flourish />
          <h3>Sinopse</h3>
          {book.synopsis
            ? book.synopsis.split("\n").map((par, i) => <p key={i} className={i === 0 ? "dropcap" : ""}>{par}</p>)
            : <p className="blank">A sinopse deste volume será publicada aqui.</p>}
          {(book.story || !book.synopsis) && (
            <>
              <h3>A história</h3>
              <p className={book.story ? "" : "blank"}>{book.story ?? "Espaço para apresentar o mundo, os personagens e o que move esta narrativa."}</p>
            </>
          )}
          <h3>Ficha editorial</h3>
          <dl>
            {([["Gênero", book.genre], ["Editora", info.editora], ["Ano", info.ano], ["Páginas", info.paginas], ["Formato", info.formato], ["ISBN", info.isbn]] as const).filter(([, v]) => v || !book.synopsis).map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd className={v ? "" : "blank"}>{v ?? pending}</dd></div>
            ))}
          </dl>
          {book.buyUrl
            ? <a className="btn" href={book.buyUrl} target="_blank" rel="noopener noreferrer">Adquirir o livro</a>
            : <p className="soon">O link de compra ainda não está disponível.</p>}
        </motion.article>
        <button type="button" className="close" onClick={onClose} aria-label="Fechar apresentação">✕</button>
        <nav className="pager" aria-label="Outros volumes">
          <button type="button" onClick={() => onStep(-1)}>← Anterior</button>
          <span>{index + 1} de {total}</span>
          <button type="button" onClick={() => onStep(1)}>Próximo →</button>
        </nav>
      </motion.div>
    </motion.div>
  );
}
