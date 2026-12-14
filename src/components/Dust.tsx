import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";

/** Partículas de poeira suspensas na luz. */
export function Dust({ count = 70 }: { count?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const still = useReducedMotion();
  useEffect(() => {
    const cv = ref.current; if (!cv || still) return;
    const g = cv.getContext("2d")!;
    const n = window.innerWidth < 700 ? count / 2 : count;
    const motes = Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.6 + 0.3, v: Math.random() * 0.012 + 0.003, p: Math.random() * 6.3 }));
    let raf = 0, last = performance.now(), visible = true;
    const size = () => { cv.width = cv.clientWidth; cv.height = cv.clientHeight; };
    size();
    const tick = (t: number) => {
      const dt = Math.min((t - last) / 1000, 0.05); last = t;
      g.clearRect(0, 0, cv.width, cv.height);
      for (const m of motes) {
        m.y -= m.v * dt; m.x += Math.sin(t / 3000 + m.p) * 0.004 * dt;
        if (m.y < 0) m.y = 1;
        g.globalAlpha = 0.18 + 0.3 * (0.5 + 0.5 * Math.sin(t / 1400 + m.p));
        g.fillStyle = "#ffd78f";
        g.beginPath(); g.arc(m.x * cv.width, m.y * cv.height, m.r, 0, 7); g.fill();
      }
      if (visible) raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; cancelAnimationFrame(raf); if (visible) raf = requestAnimationFrame(tick); });
    io.observe(cv); window.addEventListener("resize", size);
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("resize", size); };
  }, [count, still]);
  return <canvas ref={ref} className="dust" aria-hidden="true" />;
}
