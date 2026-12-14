import type { Ornament } from "../data/books";

const paths: Record<Ornament, React.ReactNode> = {
  sol: <><circle cx="24" cy="24" r="8" />{Array.from({ length: 12 }, (_, i) => <path key={i} transform={`rotate(${i * 30} 24 24)`} d={i % 2 ? "M24 12v-5" : "M24 12V3"} />)}</>,
  lua: <><path d="M29 7a18 18 0 1 0 12 27A15 15 0 0 1 29 7Z" /><path d="M36 12l1.5 4 4 1.5-4 1.5L36 23l-1.500-4-4-1.500 4-1.500Z" /></>,
  folha: <><path d="M9 39C6 20 20 7 40 8c1 20-12 34-31 31Z" /><path d="M7 41 32 16M18 30v-10M18 30h10M25 23v-8M25 23h8" /></>,
  olho: <><path d="M4 24c10-17 30-17 40 0-10 17-30 17-40 0Z" /><circle cx="24" cy="24" r="7" /><circle cx="24" cy="24" r="2" /><path d="M24 7V3M10 12 7 9M38 12l3-3" /></>,
  chama: <><path d="M24 4c2 10 14 14 13 27-1 8-7 13-13 13s-13-5-13-13c0-7 5-9 6-15 4 3 4 7 4 9 4-5 6-12 3-21Z" /><path d="M24 26c5 5 7 8 6 12-1 3-3 6-6 6s-6-3-6-6 3-6 6-12Z" /></>,
  pena: <><path d="M40 6C22 8 12 20 13 36c16 0 26-10 27-30Z" /><path d="M8 43 31 15M18 29l9 1M22 23l10 1" /></>,
  onda: <>{[14, 24, 34].map((y) => <path key={y} d={`M4 ${y}c5-7 10-7 13 0s8 7 13 0 9-7 14 0`} />)}</>,
  estrela: <><path d="M24 3l5 16 16 5-16 5-5 16-5-16-16-5 16-5Z" /><circle cx="24" cy="24" r="21" strokeDasharray="1 5" /></>,
};

export function Emblem({ name, className }: { name: Ornament; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

export function Flourish() {
  return (
    <svg className="flourish" viewBox="0 0 240 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" aria-hidden="true">
      <path d="M6 12h70c14 0 18-9 28-9 8 0 9 10 1 10M234 12h-70c-14 0-18 9-28 9-8 0-9-10-1-10" />
      <path className="flourish-gem" d="M120 4l8 8-8 8-8-8Z" />
      <circle cx="6" cy="12" r="2" /><circle cx="234" cy="12" r="2" />
    </svg>
  );
}

export function Corners() {
  return (
    <>
      {["tl", "tr", "bl", "br"].map((c) => (
        <svg key={c} className={`corner ${c}`} viewBox="0 0 60 60" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
          <path d="M2 58V2h56M9 40V9h31" /><path d="M9 22c10 0 13-3 13-13M2 2l15 15" /><circle cx="20" cy="20" r="3" />
        </svg>
      ))}
    </>
  );
}

export function SectionTitle({ title, lead }: { title: string; lead: string }) {
  return (
    <header className="section-title">
      <h1 tabIndex={-1}>{title}</h1>
      <Flourish />
      <p>{lead}</p>
    </header>
  );
}
