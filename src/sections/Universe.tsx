import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { Emblem, SectionTitle } from "../components/Ornaments";
import { ReadingOrder } from "../components/ReadingOrder";
import { SecretShelf } from "../components/SecretShelf";
import { Reveal } from "../components/Reveal";
import { categories, type Entry } from "../data/universe";

function Card({ n, entry, fields }: { n: number; entry?: Entry; fields: string[] }) {
  const [open, setOpen] = useState(false);
  return (
    <article className={`ficha paper${open ? " open" : ""}`}>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="ficha-no">Ficha {String(n).padStart(2, "0")}</span>
        <strong>{entry?.name ?? "Registro em branco"}</strong>
        <span className="ficha-kind">{entry?.kind ?? "aguardando o escriba"}</span>
        <span className="ficha-toggle">{open ? "Recolher" : "Desdobrar"}</span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div className="ficha-body" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.5, ease: [0.22, 0.7, 0.2, 1] }}>
            <div>
              {entry?.image && <img src={entry.image} alt={entry.name} loading="lazy" />}
              {entry?.text ? <p>{entry.text}</p> : <dl>{fields.map((f) => <div key={f}><dt>{f}</dt><dd className="blank">A registrar</dd></div>)}</dl>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}

export function Universe() {
  const [id, setId] = useState(categories[0].id);
  const cat = categories.find((c) => c.id === id)!;
  const still = useReducedMotion();
  const needle = useSpring(useMotionValue(0), { stiffness: 50, damping: 9 });
  const tx = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 });
  const ty = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 });
  const rx = useTransform(ty, (v) => 9 - v * 7), ry = useTransform(tx, (v) => v * 8);
  const map = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => {
    if (still || e.pointerType !== "mouse") return;
    const r = map.current!.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    tx.set(x - 0.5); ty.set(y - 0.5);
    needle.set((Math.atan2((x - 0.869) * r.width, -(y - 0.778) * r.height) * 180) / Math.PI);
  };
  return (
    <div className="page universe-page">
      <SectionTitle title="Universo e Histórias" lead="Um atlas em construção. Escolha um marcador no mapa para abrir aquela parte do arquivo." />
      <ReadingOrder />
      <Reveal>
        <div className="map-table" onPointerMove={move} onPointerLeave={() => { tx.set(0); ty.set(0); needle.set(0); }}>
          <motion.div className="map" ref={map} style={{ rotateX: still ? 0 : rx, rotateY: ry }}>
            <img src="img/atlas.webp" alt="Mapa antigo de um território fantástico ainda sem nomes" />
            <motion.span className="needle" style={{ rotate: needle }} aria-hidden="true" />
            {categories.map((c) => (
              <button key={c.id} type="button" className={`marker${c.id === id ? " on" : ""}`} style={{ left: `${c.at[0]}%`, top: `${c.at[1]}%` }} aria-pressed={c.id === id} onClick={() => setId(c.id)}>
                <span className="seal"><Emblem name={c.ornament} /></span>
                <span className="marker-label">{c.label}</span>
              </button>
            ))}
          </motion.div>
        </div>
      </Reveal>
      <div className="index-tabs" role="group" aria-label="Categorias do arquivo">
        {categories.map((c) => <button key={c.id} type="button" aria-pressed={c.id === id} onClick={() => setId(c.id)}>{c.label}</button>)}
      </div>
      <AnimatePresence mode="wait">
        <motion.section key={id} className="archive" aria-live="polite" initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} transition={{ duration: 0.45 }}>
          <h2>{cat.label}</h2>
          <p>{cat.intro}</p>
          <div className="fichas">
            {(cat.entries.length ? cat.entries : [undefined, undefined, undefined]).map((e, i) => <Card key={i} n={i + 1} entry={e} fields={cat.fields} />)}
          </div>
        </motion.section>
      </AnimatePresence>
      <Reveal>
        <SecretShelf />
      </Reveal>
    </div>
  );
}
