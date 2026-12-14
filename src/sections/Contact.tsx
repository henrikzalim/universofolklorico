import { useState } from "react";
import { Corners, Emblem, Flourish, SectionTitle } from "../components/Ornaments";
import { Reveal } from "../components/Reveal";
import type { Ornament } from "../data/books";
import { site } from "../data/site";

interface Way { id: string; title: string; text: string; links: { label: string; href: string }[]; icon: Ornament }

const ways: Way[] = [
  { id: "email", title: "E-mail", text: "Para convites, parcerias e cartas de leitores.", icon: "pena",
    links: [{ label: "Enviar e-mail", href: site.email && `mailto:${site.email}` }] },
  { id: "instagram", title: "Instagram", text: "Novidades, bastidores e conversas sobre as histórias.", icon: "olho",
    links: site.instagram.map((p) => ({ label: p.nome, href: p.url })) },
  { id: "fisico", title: "Livro físico", text: "Peça o seu exemplar impresso pelo formulário.", icon: "folha",
    links: [{ label: "Comprar o livro físico", href: site.formularioLivroFisico }] },
];

export function Contact() {
  const [status, setStatus] = useState("");
  const copy = async () => {
    try { await navigator.clipboard.writeText(site.email); setStatus("E-mail copiado."); }
    catch { setStatus("Selecione o endereço para copiar."); }
  };
  return (
    <div className="page contact-page">
      <SectionTitle title="Contato" lead="Cartas de leitores, convites, parcerias e causos para contar." />
      <div className="ways">
        {ways.map((w, i) => (
          <Reveal key={w.id} delay={i * 0.12}>
            <section className="way paper">
              <Corners />
              <span className="way-seal"><Emblem name={w.icon} /></span>
              <h2>{w.title}</h2>
              <Flourish />
              <p>{w.text}</p>
              <div className="way-links">
                {w.links.map((l, n) => l.href
                  ? <a key={l.label} className={`btn${n ? " alt" : ""}`} href={l.href} {...(w.id === "email" ? {} : { target: "_blank", rel: "noopener noreferrer" })}>{l.label}</a>
                  : <span key={l.label} className="btn waiting">Em breve</span>)}
              </div>
              {w.id === "email" && site.email && (
                <p className="addr">{site.email} <button type="button" onClick={copy}>Copiar</button></p>
              )}
            </section>
          </Reveal>
        ))}
      </div>
      <p className="way-status" role="status">{status}</p>
    </div>
  );
}
