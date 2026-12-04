import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, useApi, type Exhibit } from "../api";
import { Loading, MemoryBar, fadeStyle } from "../components";
import Emoji3D from "../Emoji3D";

export default function ExhibitPage() {
  const { id } = useParams();
  const { data: e, error, reload } = useApi<Exhibit>(`/exhibits/${id}`, 5000);
  const [story, setStory] = useState("");
  const [author, setAuthor] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  if (!e) return <Loading error={error} />;

  async function revive(ev: React.FormEvent) {
    ev.preventDefault();
    try {
      await api(`/exhibits/${e!.id}/revive`, { method: "POST", body: JSON.stringify({ text: story || undefined, author: author || undefined }) });
      setStory("");
      setMsg("✨ Souvenir ravivé, merci !");
      reload();
    } catch (err) {
      setMsg(`⚠️ ${(err as Error).message}`);
    }
  }

  return (
    <article className="exhibit">
      <p><Link to={`/salles/${e.room}`}>← Retour à la salle</Link></p>
      <div className="exhibit-hero">
        <div className="exhibit-big" style={fadeStyle(e.memory)}><Emoji3D e={e.emoji} size="78%" anim="bounce" /></div>
        <div>
          <span className={`year ${e.year > 2026 ? "future" : ""}`}>{e.year}{e.year > 2026 ? " · souvenir du futur" : ""}</span>
          <h1 className="page-title">{e.title}</h1>
          <p className="muted">Par {e.inventors}</p>
          <MemoryBar memory={e.memory} />
        </div>
      </div>

      <p className="lead">{e.summary}</p>
      {e.funFact && <p className="funfact">💡 {e.funFact}</p>}

      <section aria-labelledby="raviver" className="card">
        <h2 id="raviver">Raviver ce souvenir</h2>
        <p className="muted">Raconte ce que cette œuvre évoque pour toi : ton récit la fait revivre pour les prochains visiteurs.</p>
        <form onSubmit={revive} className="form">
          <label>Ton récit (facultatif)
            <textarea value={story} onChange={(x) => setStory(x.target.value)} maxLength={600} rows={3} />
          </label>
          <label>Ton prénom (facultatif)
            <input value={author} onChange={(x) => setAuthor(x.target.value)} maxLength={40} />
          </label>
          <button className="btn primary">✨ Raviver</button>
          {msg && <p role="status">{msg}</p>}
        </form>
      </section>

      {e.stories.length > 0 && (
        <section aria-labelledby="recits">
          <h2 id="recits">Récits des visiteurs</h2>
          {e.stories.map((s, i) => (
            <blockquote key={i} className={`story ${s.by}`}>
              <p>{s.text}</p>
              <footer>{s.by === "ia" ? "🤖 Raconté par une IA" : "👤"} · {s.author} · {new Date(s.at).toLocaleString("fr-FR")}</footer>
            </blockquote>
          ))}
        </section>
      )}
    </article>
  );
}
