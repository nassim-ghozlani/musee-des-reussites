import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useApi, type Exhibit, type Tour } from "../api";
import { AiBadge, Loading, MemoryBar, fadeStyle } from "../components";
import { Reveal } from "../motion";
import Emoji3D from "../Emoji3D";

export function TourList() {
  const { data, error } = useApi<Tour[]>("/tours");
  return (
    <>
      <h1 className="page-title">Visites guidées</h1>
      <p className="lead">Des parcours sur mesure à travers le musée. Les plus récents ont été imaginés par des IA, à la demande des visiteurs.</p>
      {!data ? <Loading error={error} /> : data.length === 0 ? (
        <p className="muted">Aucune visite pour l'instant. <Link to="/ia">Connecte une IA et demande-lui d'en créer une.</Link></p>
      ) : (
        <div className="grid">
          {data.map((t, i) => (
            <Reveal key={t.id} delay={(i % 3) * 100}><Link to={`/visites/${t.id}`} className="card">
              <h2>{t.title}</h2>
              <p className="muted">Pour {t.visitor} · {t.exhibitIds.length} étapes</p>
              {t.theme && <p>{t.theme}</p>}
              {t.createdBy === "ia" && <AiBadge />}
            </Link></Reveal>
          ))}
        </div>
      )}
    </>
  );
}

export function TourPage() {
  const { id } = useParams();
  const { data, error } = useApi<Tour & { exhibits: Exhibit[] }>(`/tours/${id}`, 0);
  const [step, setStep] = useState(0);
  if (!data) return <Loading error={error} />;
  const e = data.exhibits[step];
  return (
    <>
      <p><Link to="/visites">← Toutes les visites</Link></p>
      <h1 className="page-title">{data.title}</h1>
      <p className="muted">Pour {data.visitor} {data.createdBy === "ia" && <AiBadge />}</p>
      {data.theme && <p className="lead">{data.theme}</p>}

      <ol className="steps" aria-label="Étapes de la visite">
        {data.exhibits.map((x, i) => (
          <li key={x.id}>
            <button className={i === step ? "active" : ""} onClick={() => setStep(i)} aria-current={i === step ? "step" : undefined}>
              {i + 1}. <Emoji3D e={x.emoji} size="1.4em" anim="none" />
            </button>
          </li>
        ))}
      </ol>

      {e && (
        <section className="card tour-stop" aria-live="polite" key={step}>
          <span className="muted">Étape {step + 1} sur {data.exhibits.length}</span>
          <div className="exhibit-hero">
            <div className="exhibit-big" style={fadeStyle(e.memory)}><Emoji3D e={e.emoji} size="78%" anim="bounce" /></div>
            <div>
              <span className={`year ${e.year > 2026 ? "future" : ""}`}>{e.year}</span>
              <h2>{e.title}</h2>
              <MemoryBar memory={e.memory} />
            </div>
          </div>
          <p>{e.summary}</p>
          {e.funFact && <p className="funfact">💡 {e.funFact}</p>}
          <div className="hero-actions">
            <button className="btn" disabled={step === 0} onClick={() => setStep(step - 1)}>← Précédent</button>
            {step < data.exhibits.length - 1
              ? <button className="btn primary" onClick={() => setStep(step + 1)}>Suivant →</button>
              : <Link to="/" className="btn primary">Fin de la visite 🎉</Link>}
            <Link to={`/oeuvres/${e.id}`} className="btn">Voir la fiche</Link>
          </div>
        </section>
      )}
    </>
  );
}
