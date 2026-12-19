import { useEffect, useRef, useState } from "react";
import { MotionConfig, motion, useReducedMotion } from "motion/react";
import { Emblem, Flourish } from "./components/Ornaments";
import { Home } from "./sections/Home";
import { Books } from "./sections/Books";
import { Author } from "./sections/Author";
import { Universe } from "./sections/Universe";
import { Contact } from "./sections/Contact";

const routes = [
  { id: "inicio", label: "Início", short: "Início", icon: "chama", View: Home },
  { id: "livros", label: "Meus Livros", short: "Livros", icon: "pena", View: Books },
  { id: "autor", label: "Sobre o Autor", short: "Autor", icon: "lua", View: Author },
  { id: "universo", label: "Universo e Histórias", short: "Universo", icon: "olho", View: Universe },
  { id: "contato", label: "Contato", short: "Contato", icon: "folha", View: Contact },
] as const;

const fromHash = () => routes.find((r) => r.id === location.hash.slice(1))?.id ?? "inicio";

export function App() {
  const still = useReducedMotion();
  const [route, setRoute] = useState<string>(fromHash);
  const [shown, setShown] = useState<string>(route);
  const [cover, setCover] = useState(false);
  const target = useRef(route); target.current = route;
  const navigated = useRef(false);

  useEffect(() => {
    const on = () => setRoute(fromHash());
    addEventListener("hashchange", on);
    return () => removeEventListener("hashchange", on);
  }, []);

  const swap = () => { navigated.current = true; setShown(target.current); scrollTo({ top: 0, behavior: "instant" }); setCover(false); };

  useEffect(() => {
    if (route === shown) return;
    if (still) swap(); else setCover(true);
  }, [route]); // eslint-disable-line

  useEffect(() => {
    const r = routes.find((x) => x.id === shown)!;
    document.title = shown === "inicio" ? "Universo Folklórico | Cultura, Folclore e Tradições" : `${r.label} · Universo Folklórico`;
    if (navigated.current) document.querySelector<HTMLElement>("main h1")?.focus({ preventScroll: true });
  }, [shown]);

  const View = routes.find((r) => r.id === shown)!.View;
  const panel = { open: (side: number) => ({ x: `${side * 104}%` }), closed: { x: "0%" } };

  return (
    <MotionConfig reducedMotion="user">
      <header className="topbar">
        <a className="brand" href="#inicio"><Emblem name="sol" /><span>Universo Folklórico</span></a>
        <nav aria-label="Seções">
          {routes.map((r) => (
            <a key={r.id} href={`#${r.id}`} aria-current={route === r.id ? "page" : undefined}>
              <Emblem name={r.icon} className="tab-icon" />
              <span className="full">{r.label}</span><span className="short">{r.short}</span>
              {route === r.id && <motion.i layoutId="marker" className="tab-mark" transition={{ type: "spring", stiffness: 180, damping: 24 }} />}
            </a>
          ))}
        </nav>
      </header>

      <main>
        <motion.div key={shown} initial={{ opacity: 0, scale: still ? 1 : 1.015 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 0.1 }}>
          <View />
        </motion.div>
      </main>

      <footer><Flourish /><p>Universo Folklórico</p><small>Histórias, livros e lendas.</small></footer>

      {/* cortinas de veludo entre uma seção e outra */}
      <motion.div className={`curtains${cover ? " busy" : ""}`} aria-hidden="true" initial="open" animate={cover ? "closed" : "open"}
        onAnimationComplete={(d) => d === "closed" && swap()}>
        {[-1, 1].map((s) => (
          <motion.div key={s} className={`curtain ${s < 0 ? "left" : "right"}`} custom={s} variants={panel} transition={{ duration: cover ? 0.52 : 0.75, ease: [0.65, 0, 0.3, 1] }} />
        ))}
        <motion.div className="curtain-seal" variants={{ open: { opacity: 0, scale: 0.7, rotate: -40 }, closed: { opacity: 1, scale: 1, rotate: 0 } }} transition={{ duration: 0.5, delay: cover ? 0.15 : 0 }}>
          <Emblem name="sol" />
        </motion.div>
      </motion.div>
    </MotionConfig>
  );
}
