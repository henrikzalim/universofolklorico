import { Emblem } from "./Ornaments";

/**
 * ESTANTE SECRETA: área trancada, reservada aos leitores do Clube da Leitura Folk-Lórico.
 * O texto das histórias NÃO vai neste site (ele seria público). Quando o Clube existir,
 * a porta leva para a plataforma de assinatura pelo link em CLUB_URL.
 */
const CLUB_URL: string | null = null; // ainda não existe: sem botão, só o aviso "Em breve"

export function SecretShelf() {
  return (
    <section className="secret" aria-labelledby="secret-title">
      <div className="secret-door">
        <span className="secret-lock" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="30" height="30"><path d="M7 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" strokeWidth="1.6" /><rect x="4.5" y="10" width="15" height="11" rx="2" fill="currentColor" /><circle cx="12" cy="15" r="1.6" fill="#1b0708" /></svg>
        </span>
        <p className="secret-kicker">Acesso restrito</p>
        <h3 id="secret-title">Estante Secreta</h3>
        <p className="secret-lead">Pequenas histórias que não estão nas prateleiras públicas. Reservadas aos leitores do Clube da Leitura Folk-Lórico.</p>
        {CLUB_URL ? (
          <a className="btn" href={CLUB_URL} target="_blank" rel="noopener noreferrer">Entrar no Clube</a>
        ) : (
          <p className="secret-soon">Em breve</p>
        )}
      </div>
      <ul className="secret-spines" aria-label="Volumes lacrados">
        {[1, 2, 3, 4, 5].map((n) => (
          <li key={n}>
            <span className="secret-seal"><Emblem name="olho" /></span>
            <span className="secret-no">{n}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
