import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { Corners, Emblem, Flourish, SectionTitle } from "../components/Ornaments";
import { Reveal } from "../components/Reveal";
import { author } from "../data/author";

const guide = [
  "Este é o lugar da sua apresentação. Conte quem você é e como as histórias chegaram até você.",
  "No segundo parágrafo, fale sobre o folclore, as memórias e as leituras que alimentam o seu universo.",
  "Encerre com o que o leitor pode esperar dos seus livros e dos próximos capítulos.",
];

export function Author() {
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], still ? [0, 0] : [40, -40]);
  const bio = author.bio.length ? author.bio : guide;
  return (
    <div className="page author-page">
      <SectionTitle title="Sobre o Autor" lead="A mente que vive em cada um desses universos simultaneamente." />
      <div className="editorial paper" ref={ref}>
        <Corners />
        <motion.figure className="portrait" style={{ y }}>
          <div className="frame">
            {author.photo ? <img src={author.photo} alt={author.name || "Retrato do autor"} /> : (
              <div className="portrait-empty"><Emblem name="pena" className="portrait-icon" /><span>Fotografia do autor</span></div>
            )}
          </div>
          <figcaption>{author.name || "Nome do autor"}</figcaption>
        </motion.figure>
        <div className="bio">
          <Reveal>
            <h2>{author.name || "Uma apresentação"}</h2>
            <Flourish />
          </Reveal>
          {bio.map((p, i) => (
            <Reveal key={i} delay={0.1 * i}><p className={`${i === 0 ? "dropcap" : ""} ${author.bio.length ? "" : "blank"}`}>{p}</p></Reveal>
          ))}
          <Reveal>
            <blockquote>{author.quote || "Aqui cabe uma frase sua, a que você gostaria que o leitor levasse consigo."}</blockquote>
            <dl>{author.facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd className={f.value ? "" : "blank"}>{f.value || "A definir"}</dd></div>)}</dl>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
