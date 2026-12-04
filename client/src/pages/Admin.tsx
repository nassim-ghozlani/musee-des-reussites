import { useState } from "react";
import { api, type Exhibit } from "../api";

type Pending = Exhibit & { submittedBy?: string };

export default function Admin() {
  const [password, setPassword] = useState("");
  const [items, setItems] = useState<Pending[] | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const headers = { "x-admin-password": password };

  async function load(e?: React.FormEvent) {
    e?.preventDefault();
    try {
      setItems(await api<Pending[]>("/admin/proposals", { headers }));
      setMsg(null);
    } catch (err) {
      setMsg(`⚠️ ${(err as Error).message}`);
    }
  }
  async function decide(id: number, decision: "approve" | "reject") {
    await api(`/admin/proposals/${id}/${decision}`, { method: "POST", headers });
    setMsg(decision === "approve" ? "✅ Œuvre exposée" : "🗑️ Proposition refusée");
    load();
  }

  return (
    <>
      <h1 className="page-title">Espace modération</h1>
      <p className="lead">Les propositions des visiteurs et des IA attendent ici la validation d'un humain avant d'être exposées.</p>
      <form className="form card row" onSubmit={load}>
        <label>Mot de passe <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        <button className="btn primary">Voir les propositions</button>
      </form>
      {msg && <p role="status">{msg}</p>}
      {items && (items.length === 0 ? <p className="muted">Aucune proposition en attente.</p> : items.map((p) => (
        <div key={p.id} className="card">
          <h2>{p.emoji} {p.year} : {p.title}</h2>
          <p>{p.summary}</p>
          <p className="muted">Salle : {p.room} · Par {p.inventors} · Proposé par {p.submittedBy === "ia" ? "🤖 une IA" : "👤 un visiteur"}</p>
          <div className="hero-actions">
            <button className="btn primary" onClick={() => decide(p.id, "approve")}>Exposer</button>
            <button className="btn" onClick={() => decide(p.id, "reject")}>Refuser</button>
          </div>
        </div>
      )))}
    </>
  );
}
