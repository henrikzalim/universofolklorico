import { useEffect, useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { Dust } from "../components/Dust";
import { Emblem, Flourish } from "../components/Ornaments";
import { Reveal } from "../components/Reveal";
import type { Ornament } from "../data/books";

// posições (%) das luzes do cenário, para o tremular das chamas
const glows = {
  wide: [[14.5, 58], [23.8, 61], [29.5, 63], [70.4, 63], [76, 61], [85.4, 58], [31, 37], [69, 37]],
  tall: [[11, 52.5], [27, 56], [73, 56], [89, 52.5], [29, 39], [71, 39]],
};

const doors: { to: string; title: string; text: string; icon: Ornament; tone: string }[] = [
  { to: "livros", title: "A estante", text: "Puxe um volume da prateleira e descubra a capa.", icon: "pena", tone: "scarlet" },
  { to: "universo", title: "O arquivo", text: "Mapas, criaturas, lendas e tudo o que habita as histórias.", icon: "olho", tone: "forest" },
  { to: "autor", title: "O autor", text: "Quem acende a luz e escreve cada página.", icon: "lua", tone: "wine" },
];

export function Home() {
  const still = useReducedMotion();
  const hero = useRef<HTMLElement>(null);
  const mx = useSpring(useMotionValue(0), { stiffness: 40, damping: 16 });
  const my = useSpring(useMotionValue(0), { stiffness: 40, damping: 16 });
  const { scrollY } = useScroll();
  const sink = useTransform(scrollY, [0, 900], [0, still ? 0 : 130]);
  const rise = useTransform(scrollY, [0, 900], [0, still ? 0 : -50]);
  const bgX = useTransform(mx, (v) => v * -9), bgY = useTransform(my, (v) => v * -6);
  const fgX = useTransform(mx, (v) => v * -30), fgY = useTransform(my, (v) => v * -12);
  const txtX = useTransform(mx, (v) => v * 6);

  useEffect(() => {
    if (still) return;
    const move = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; mx.set(e.clientX / innerWidth - 0.5); my.set(e.clientY / innerHeight - 0.5); };
    addEventListener("pointermove", move);
    return () => removeEventListener("pointermove", move);
  }, [mx, my, still]);

  const enter = still ? { initial: false as const } : { initial: { opacity: 0, y: 22 }, animate: { opacity: 1, y: 0 } };

  return (
    <>
      <section className="hero" ref={hero}>
        <motion.div className="camera" initial={still ? false : { scale: 1.09 }} animate={{ scale: 1 }} transition={{ duration: 3.2, ease: [0.2, 0.6, 0.2, 1] }}>
          <motion.div className="plane" style={{ y: sink }}>
            <motion.div className="stage" style={{ x: bgX, y: bgY }}>
              <picture>
                <source media="(max-aspect-ratio: 1/1)" srcSet="img/library-tall.webp" />
                <img src="img/library-wide.webp" alt="Salão de uma livraria antiga: estantes de madeira escura, lustres de velas, um arco com cortinas escarlates e um tapete vermelho" fetchPriority="high" />
              </picture>
              {(["wide", "tall"] as const).map((k) => glows[k].map(([x, y], i) => (
                <span key={k + i} className={`glow ${k}`} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * -0.73}s` }} />
              )))}
            </motion.div>
          </motion.div>
        </motion.div>
        <div className="scrim" />
        <Dust />
        <motion.div className="hero-copy" style={{ x: txtX, y: rise }}>
          <motion.div {...enter} transition={{ duration: 1.2, delay: 0.3 }}><Flourish /></motion.div>
          <motion.h1 tabIndex={-1} className="gilded" {...enter} transition={{ duration: 1.3, delay: 0.45 }}>
            <span>Universo</span> <span>Folklórico</span>
          </motion.h1>
          <motion.p {...enter} transition={{ duration: 1.2, delay: 0.75 }}>
            Uma livraria de histórias onde o folclore brasileiro ainda respira entre as estantes.
          </motion.p>
          <motion.div {...enter} transition={{ duration: 1.2, delay: 1 }}>
            <a className="btn" href="#livros">Explorar os livros</a>
          </motion.div>
        </motion.div>
        <motion.div className="camera fg" initial={still ? false : { scale: 1.18, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 3, ease: [0.2, 0.6, 0.2, 1] }}>
          <motion.div className="stage" style={{ x: fgX, y: fgY }}>
            <picture>
              <source media="(max-aspect-ratio: 1/1)" srcSet="img/front-tall.webp" />
              <img src="img/front-wide.webp" alt="" />
            </picture>
          </motion.div>
        </motion.div>
      </section>

      <section className="vestibule" aria-labelledby="doors-title">
        <Reveal className="section-title">
          <h2 id="doors-title">Três portas</h2>
          <Flourish />
          <p>Escolha por onde entrar.</p>
        </Reveal>
        <div className="doors">
          {doors.map((d, i) => (
            <Reveal key={d.to} delay={i * 0.14}>
              <a className={`door ${d.tone}`} href={`#${d.to}`}>
                <Emblem name={d.icon} className="door-icon" />
                <h3>{d.title}</h3>
                <p>{d.text}</p>
                <span className="door-go">Entrar</span>
              </a>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
