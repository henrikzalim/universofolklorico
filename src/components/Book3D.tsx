import { useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import type { Book } from "../data/books";
import { Emblem } from "./Ornaments";

export function CoverArt({ book }: { book: Book }) {
  if (book.coverImage) return <img className="cover-img" src={book.coverImage} alt={`Capa de ${book.title}`} loading="lazy" />;
  return (
    <span className="cover-art">
      <span className="cover-frame" />
      <span className="cover-series">Universo Folklórico</span>
      <Emblem name={book.ornament} className="cover-emblem" />
      <span className="cover-title">{book.title}</span>
      <span className="cover-note">capa a definir</span>
    </span>
  );
}

/** largura da lombada na estante, em px. Lombadas muito finas (proporção real) ganham um mínimo para aparecer;
 *  na apresentação o livro continua na proporção real. */
const SHELF_MIN_SPINE = 34;
export const spineWidth = (book: Book, scale: number, widen: number) =>
  Math.max(Math.round(book.spineRatio ? book.height * scale * book.spineRatio : book.thickness * widen), Math.round(SHELF_MIN_SPINE * scale));

interface Props { book: Book; scale: number; widen: number; active: boolean; setActive: (id: string | null) => void; onOpen: (id: string) => void }

export function Book3D({ book, scale, widen, active, setActive, onOpen }: Props) {
  const still = useReducedMotion();
  const ref = useRef<HTMLButtonElement>(null);
  const pointer = useRef("mouse");
  const [shift, setShift] = useState(0);
  const [touch, setTouch] = useState(false);
  const t = spineWidth(book, scale, widen);
  const h = Math.round(book.height * scale);
  const d = Math.round(h * (book.coverRatio ?? 0.66));

  const reveal = () => {
    const r = ref.current!.getBoundingClientRect();
    const c = r.left + r.width / 2, half = d * 0.54 + 10, vw = document.documentElement.clientWidth;
    setShift(c - half < 0 ? half - c : c + half > vw ? vw - half - c : 0);
    setTouch(pointer.current === "touch" || pointer.current === "pen");
    setActive(book.id);
  };
  const hide = () => setActive(null);

  const spring = { type: "spring", stiffness: 95, damping: 17, mass: 0.9 } as const;
  return (
    <button
      ref={ref} type="button" data-book
      className={`slot ${book.material}${active ? " is-open" : ""}`}
      style={{ "--t": `${t}px`, "--h": `${h}px`, "--d": `${d}px`, "--c": book.color, "--shift": `${shift}px` } as React.CSSProperties}
      aria-label={`${book.title}, volume ${book.volume}. Abrir apresentação`}
      onPointerEnter={(e) => e.pointerType === "mouse" && reveal()}
      onPointerLeave={(e) => e.pointerType === "mouse" && hide()}
      onPointerDown={(e) => (pointer.current = e.pointerType)}
      onKeyDown={() => (pointer.current = "keyboard")}
      onFocus={(e) => e.currentTarget.matches(":focus-visible") && reveal()}
      onBlur={() => active && hide()}
      onClick={() => ((pointer.current === "touch" || pointer.current === "pen") && !active ? reveal() : onOpen(book.id))}
    >
      <motion.span className="shadow" animate={{ opacity: active ? 0.45 : 0.85, scaleX: active ? 2.6 : 1, x: active ? shift : 0 }} transition={spring} />
      <motion.span
        className="book3d"
        initial={false}
        animate={{ z: active ? 70 - t / 2 : -d / 2, y: active ? -16 : 0, x: active ? shift : 0, rotateY: active ? -90 : 0 }}
        transition={still ? { duration: 0 } : {
          z: { ...spring, stiffness: 140, delay: active ? 0 : 0.14 },
          rotateY: { ...spring, delay: active ? 0.1 : 0 },
          x: spring, y: spring,
        }}
      >
        <span className={`face spine${book.spineImage || book.spineShelf ? " art" : ""}`}>
          {book.spineShelf && <img src={book.spineShelf} alt="" />}
          {!book.spineImage && !book.spineShelf ? (
            <>
              <span className="band b1" /><span className="spine-vol">{book.volume}</span><span className="band b2" />
              <span className="spine-title">{book.title}</span>
              <span className="band b3" /><Emblem name={book.ornament} className="spine-emblem" /><span className="band b4" />
            </>
          ) : book.spineShelf ? (
            <>
              <span className="band b1" /><span className="spine-vol">{book.volume}</span><span className="band b2" />
              <span className="spine-title big">{book.title.split(": ").flatMap((t, i) => (i ? [<br key={`b${i}`} />, t] : [t]))}</span>
              <span className="spine-author">Henrik Zalim</span>
              <span className="band b3" /><span className="band b4" />
            </>
          ) : <img src={book.spineImage} alt="" />}
        </span>
        <span className={`face cover${book.coverImage ? " art" : ""}`}>
          <CoverArt book={book} />
          <span className="open-hint">{touch ? "Toque de novo para abrir" : "Clique para abrir"}</span>
        </span>
        <span className="face back" />
        <span className="face pages" />
      </motion.span>
    </button>
  );
}
