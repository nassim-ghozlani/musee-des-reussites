import { useState } from "react";
import { api, useApi, type Room } from "../api";

export default function Propose() {
  const rooms = useApi<Room[]>("/rooms", 0);
  const [form, setForm] = useState({ title: "", year: "2030", room: "", inventors: "", summary: "", emoji: "" });
  const [msg, setMsg] = useState<string | null>(null);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm({ ...form, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const r = await api<{ id: number }>("/proposals", { method: "POST", body: JSON.stringify(form) });
      setMsg(`✅ Merci ! Ta proposition n°${r.id} sera exposée après validation par l'équipe du musée.`);
      setForm({ title: "", year: "2030", room: "", inventors: "", summary: "", emoji: "" });
    } catch (err) {
      setMsg(`⚠️ ${(err as Error).message}`);
    }
  }

  return (
    <>
      <h1 className="page-title">Proposer une œuvre</h1>
      <p className="lead">Toi aussi tu as vu le futur ? Propose une invention, une découverte ou une aventure humaine entre 2006 et 2046.</p>
      <form className="form card" onSubmit={submit}>
        <label>Titre * <input required minLength={5} maxLength={80} value={form.title} onChange={set("title")} /></label>
        <div className="row">
          <label>Année * <input type="number" required min={2006} max={2046} value={form.year} onChange={set("year")} /></label>
          <label>Emoji <input maxLength={8} value={form.emoji} onChange={set("emoji")} placeholder="✨" /></label>
          <label>Salle *
            <select required value={form.room} onChange={set("room")}>
              <option value="">Choisir…</option>
              {rooms.data?.map((r) => <option key={r.id} value={r.id}>{r.emoji} {r.name}</option>)}
            </select>
          </label>
        </div>
        <label>Inventeurs ou inventrices <input maxLength={100} value={form.inventors} onChange={set("inventors")} /></label>
        <label>Description * <textarea required minLength={20} maxLength={500} rows={4} value={form.summary} onChange={set("summary")} /></label>
        <button className="btn primary">Envoyer ma proposition</button>
        {msg && <p role="status">{msg}</p>}
      </form>
    </>
  );
}
