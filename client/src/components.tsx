import { Link } from "react-router-dom";
import type { Exhibit } from "./api";
import Emoji3D from "./Emoji3D";

/** Applique l'effet "souvenir qui s'efface" selon le niveau de mémoire. */
export function fadeStyle(memory: number): React.CSSProperties {
  const lost = 100 - memory;
  return {
    filter: `blur(${(lost / 100) * 2.5}px) grayscale(${lost}%)`,
    opacity: 0.35 + (memory / 100) * 0.65,
  };
}

export function MemoryBar({ memory }: { memory: number }) {
  const level = memory >= 70 ? "ok" : memory >= 40 ? "warn" : "danger";
  const label = memory === 0 ? "Souvenir oublié" : memory < 40 ? "Souvenir qui s'efface" : memory < 70 ? "Souvenir qui pâlit" : "Souvenir vivace";
  return (
    <div className="memory">
      <div className="memory-label">
        <span>{label}</span>
        <span>{memory} %</span>
      </div>
      <div className="memory-track" role="progressbar" aria-valuenow={memory} aria-valuemin={0} aria-valuemax={100} aria-label="Niveau de mémoire">
        <div className={`memory-fill ${level}`} style={{ width: `${memory}%` }} />
      </div>
    </div>
  );
}

export function ExhibitCard({ e }: { e: Exhibit }) {
  return (
    <Link to={`/oeuvres/${e.id}`} className="card exhibit-card">
      <div className="exhibit-emoji" style={fadeStyle(e.memory)}><Emoji3D e={e.emoji} size={56} delay={e.id * 130} /></div>
      <div className="exhibit-body">
        <span className={`year ${e.year > 2026 ? "future" : ""}`}>{e.year}{e.year > 2026 ? " · souvenir du futur" : ""}</span>
        <h3 style={{ opacity: 0.6 + e.memory / 250 }}>{e.title}</h3>
        <MemoryBar memory={e.memory} />
      </div>
    </Link>
  );
}

export function Loading({ error }: { error?: string | null }) {
  return <p className="muted" role="status">{error ? `⚠️ ${error}` : "Chargement des souvenirs…"}</p>;
}

export const AiBadge = () => <span className="badge ai">🤖 créé par une IA</span>;
