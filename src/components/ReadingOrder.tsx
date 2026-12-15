import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { readingOrder } from "../data/reading";
import { Emblem } from "./Ornaments";

const ease = [0.22, 0.7, 0.2, 1] as const;

function Timeline() {
  const still = useReducedMotion();
  const track = useRef<HTMLOListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const measure = useCallback(() => {
    const el = track.current!;
    const start = el.scrollLeft < 4, end = el.scrollLeft > el.scrollWidth - el.clientWidth - 4;
    setEdge((e) => (e.start === start && e.end === end ? e : { start, end }));
  }, []);

  useEffect(() => {
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(track.current!);
    return () => watch.disconnect();
  }, [measure]);

  const slide = (side: number) => {
    const el = track.current!;
    const step = el.firstElementChild!.getBoundingClientRect().width;
    const count = Math.max(1, Math.floor(el.clientWidth / step) - 1);
    el.scrollBy({ left: side * step * count, behavior: still ? "auto" : "smooth" });
  };

  return (
    <div className="reading-box">
      <ul className="reading-legend">
        <li className="main">Livros principais</li>
        <li className="side">Extras</li>
      </ul>
      <ol ref={track} className="reading-track" tabIndex={0} aria-label="Obras em ordem de leitura" onScroll={measure}>
        {readingOrder.map((r, i) => (
          <motion.li key={r.title} className={r.main ? "main" : "side"} initial={still ? false : { x: 70, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.7, ease, delay: 0.15 + i * 0.08 }}>
            <div className="reading-head" aria-hidden="true">
              {!r.main && (
                <svg className="reading-branch" viewBox="0 0 100 100" preserveAspectRatio="none">
                  <path d="M0 0 C38 0 50 40 50 100" />
                </svg>
              )}
              <span className="reading-node">{i + 1}</span>
            </div>
            <div className="reading-cover" style={{ "--c": r.color } as React.CSSProperties}>
              {r.cover ? <img className="cover-img" src={r.cover} alt={`Capa de ${r.title}`} /> : (
                <span className="cover-art" aria-hidden="true">
                  <span className="cover-frame" />
                  <span className="cover-series">{r.series ?? "Universo Folklórico"}</span>
                  <Emblem name={r.ornament} className="cover-emblem" />
                  <span className="cover-title">{r.title}</span>
                  <span className="cover-note">capa provisória</span>
                </span>
              )}
            </div>
            <h3>{r.series && <span>{r.series}</span>}{r.title}</h3>
            {r.note && <p>{r.note}</p>}
          </motion.li>
        ))}
      </ol>
      <div className="reading-arrows">
        <button type="button" onClick={() => slide(-1)} disabled={edge.start} aria-label="Ver obras anteriores">←</button>
        <button type="button" onClick={() => slide(1)} disabled={edge.end} aria-label="Ver próximas obras">→</button>
      </div>
    </div>
  );
}

export function ReadingOrder() {
  const [open, setOpen] = useState(false);
  const still = useReducedMotion();
  return (
    <div className="reading">
      <button type="button" className="btn" aria-expanded={open} aria-controls="reading-panel" onClick={() => setOpen(!open)}>
        {open ? "Recolher a ordem" : "Ordem de Leitura"}
      </button>
      <div id="reading-panel">
        <AnimatePresence initial={false}>
          {open && (
            <motion.div className="reading-slide" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: still ? 0 : 0.7, ease }}>
              <Timeline />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
