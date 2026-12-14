import { useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import type { Book } from "../data/books";
import { CoverArt } from "./Book3D";
import { Emblem } from "./Ornaments";

/** pose de repouso: lombada, capa e topo do miolo à vista */
const REST = { x: -12, y: 30 };
const tiltLimit = (v: number) => Math.max(-65, Math.min(65, v));
const spring = { stiffness: 140, damping: 24, mass: 0.8 };

/** Livro em volume que gira com o mouse, o dedo ou as setas do teclado. */
export function Book360({ book }: { book: Book }) {
  const still = useReducedMotion();
  const x = useMotionValue(REST.x), y = useMotionValue(REST.y);
  const sx = useSpring(x, spring), sy = useSpring(y, spring);
  const drag = useRef<{ id: number; px: number; py: number; t: number; v: number } | null>(null);

  // espessura em relação à largura da capa
  const thickness = book.spineRatio && book.coverRatio ? book.spineRatio / book.coverRatio : Math.min(book.thickness / (book.height * 0.66), 0.2);

  const turn = (dx: number, dy: number) => { y.set(y.get() + dx); x.set(tiltLimit(x.get() + dy)); };
  const reset = () => { x.set(REST.x); y.set(REST.y + Math.round((y.get() - REST.y) / 360) * 360); };

  const down = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id: e.pointerId, px: e.clientX, py: e.clientY, t: e.timeStamp, v: 0 };
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = (e.clientX - d.px) * 0.6, dy = (e.clientY - d.py) * -0.4;
    d.v = dx / Math.max(e.timeStamp - d.t, 8);
    d.px = e.clientX; d.py = e.clientY; d.t = e.timeStamp;
    turn(dx, dy);
  };
  const up = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    // o livro continua um pouco depois de um gesto rápido
    if (!still && e.timeStamp - d.t < 90) y.set(y.get() + Math.max(-150, Math.min(150, d.v * 130)));
  };
  const key = (e: React.KeyboardEvent) => {
    const step: Record<string, [number, number]> = { ArrowLeft: [-30, 0], ArrowRight: [30, 0], ArrowUp: [0, 12], ArrowDown: [0, -12] };
    if (step[e.key]) { e.preventDefault(); e.stopPropagation(); turn(...step[e.key]); }
    if (e.key === "Home") { e.preventDefault(); reset(); }
  };
  const art = (src?: string) => (src ? { backgroundImage: `url("${src}")` } : undefined);

  return (
    <>
      <div className="viewer" tabIndex={0} role="group" aria-label={`${book.title} em 3D. Arraste ou use as setas para girar.`}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={key} onDoubleClick={reset}>
        <motion.div className={`big-book ${book.material}`}
          style={{ rotateX: still ? x : sx, rotateY: still ? y : sy, "--c": book.color, "--thick": thickness, aspectRatio: book.coverRatio ?? 2 / 3 } as never}
          initial={still ? false : { opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, ease: [0.22, 0.7, 0.2, 1], delay: 0.15 }}>
          <span className={`bb-back${book.backImage ? " art" : ""}`} style={art(book.backImage)}>
            {!book.backImage && <Emblem name={book.ornament} />}
          </span>
          <span className="bb-spine" style={art(book.spineImage)}>{!book.spineImage && <span>{book.title}</span>}</span>
          <span className="bb-fore" /><span className="bb-top" /><span className="bb-bottom" />
          <span className={`big-front${book.coverImage ? " art" : ""}`}><CoverArt book={book} /></span>
        </motion.div>
      </div>
      <span className="floor-shadow" />
      <p className="turn-hint">Arraste o livro para girar <button type="button" onClick={reset}>Voltar à posição</button></p>
    </>
  );
}
