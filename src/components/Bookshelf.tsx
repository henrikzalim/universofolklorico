import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Book } from "../data/books";
import { Book3D, spineWidth } from "./Book3D";

const GAP = 7;

/** Distribui os livros em prateleiras equilibradas conforme a largura disponível. */
function shelve(books: Book[], width: number, scale: number, widen: number) {
  const longest = Math.max(...books.map((b) => spineWidth(b, scale, widen))) + GAP;
  const perRow = Math.max(1, Math.min(width < 520 ? 4 : 6, Math.floor((width - 24) / longest)));
  const count = Math.ceil(books.length / perRow);
  const size = Math.ceil(books.length / count);
  return Array.from({ length: count }, (_, i) => books.slice(i * size, (i + 1) * size));
}

function Decor({ kind }: { kind: number }) {
  if (kind % 3 === 0) return <span className="decor stack" aria-hidden="true"><i /><i /><i /></span>;
  if (kind % 3 === 1) return <span className="decor candle" aria-hidden="true"><i className="flame" /><i className="wax" /><i className="dish" /></span>;
  return <span className="decor orb" aria-hidden="true"><i className="ball" /><i className="foot" /></span>;
}

export function Bookshelf({ books, onOpen }: { books: Book[]; onOpen: (id: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(900);
  const [active, setActive] = useState<string | null>(null);
  useLayoutEffect(() => {
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(ref.current!);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    const out = (e: PointerEvent) => { if (!(e.target as HTMLElement).closest("[data-book]")) setActive(null); };
    document.addEventListener("pointerdown", out);
    return () => document.removeEventListener("pointerdown", out);
  }, []);
  const low = window.innerHeight < 520; // celular deitado
  const scale = low ? 0.68 : width < 520 ? 0.8 : width < 800 ? 0.9 : 1;
  const widen = low || width < 520 ? 1 : width < 800 ? 1.1 : 1.35;
  const rows = shelve(books, width, scale, widen);
  return (
    <div className="bookcase">
      <div className="crown" aria-hidden="true"><span className="plaque">Acervo</span></div>
      <div className="shelves" ref={ref}>
        {rows.map((row, i) => (
          <div className="shelf" key={i}>
            <span className="lamp" aria-hidden="true" />
            <div className="row">
              {width > 640 && <Decor kind={i * 2} />}
              <div className="group">
                {row.map((b) => (
                  <Book3D key={b.id} book={b} scale={scale} widen={widen} active={active === b.id} setActive={setActive} onOpen={(id) => { setActive(null); onOpen(id); }} />
                ))}
              </div>
              {width > 640 && <Decor kind={i * 2 + 1} />}
            </div>
            <span className="plank" aria-hidden="true" />
          </div>
        ))}
      </div>
      <div className="plinth" aria-hidden="true" />
    </div>
  );
}
