// Couche "métier" du musée : utilisée par l'API REST (site) ET par le serveur MCP (IA).
// Les données sont sauvegardées dans un fichier JSON.
import fs from "node:fs";
import path from "node:path";
import { seedRooms, seedExhibits } from "./seed.js";

export type Room = { id: string; name: string; emoji: string; description: string };
export type Story = { text: string; by: "ia" | "visiteur"; author: string; at: string };
export type Exhibit = {
  id: number;
  emoji: string;
  title: string;
  year: number;
  room: string;
  inventors: string;
  summary: string;
  funFact: string;
  status: "expose" | "en_attente" | "refuse";
  lastRevivedAt: string;
  stories: Story[];
  submittedBy?: string;
};
export type Tour = {
  id: string;
  title: string;
  visitor: string;
  theme: string;
  exhibitIds: number[];
  createdBy: "ia" | "visiteur";
  createdAt: string;
};
type Db = { rooms: Room[]; exhibits: Exhibit[]; tours: Tour[] };

const DB_FILE = process.env.DB_FILE ?? path.resolve("data/db.json");
// Vitesse d'oubli : % de mémoire perdu par heure (élevé pour que la démo soit visible).
const DECAY_PER_HOUR = Number(process.env.MEMORY_DECAY_PER_HOUR ?? 20);

let db: Db = load();

function load(): Db {
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
  } catch {
    return { rooms: seedRooms, exhibits: seedExhibits(), tours: [] };
  }
}
function save() {
  fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}
export function resetDb() {
  db = { rooms: seedRooms, exhibits: seedExhibits(), tours: [] };
  save();
}

export class NotFound extends Error {}
export class Invalid extends Error {}

// ---------- Mémoire qui s'efface ----------
export function memoryOf(e: Exhibit) {
  const hours = (Date.now() - Date.parse(e.lastRevivedAt)) / 3_600_000;
  return Math.max(0, Math.min(100, Math.round(100 - hours * DECAY_PER_HOUR)));
}
const view = (e: Exhibit) => ({ ...e, memory: memoryOf(e) });
export type ExhibitView = ReturnType<typeof view>;
const visible = () => db.exhibits.filter((e) => e.status === "expose");

// ---------- Salles ----------
export function listRooms() {
  return db.rooms.map((r) => ({ ...r, exhibitCount: visible().filter((e) => e.room === r.id).length }));
}
export function getRoom(id: string) {
  const room = db.rooms.find((r) => r.id === id);
  if (!room) throw new NotFound("Salle introuvable");
  return { ...room, exhibits: visible().filter((e) => e.room === id).sort((a, b) => a.year - b.year).map(view) };
}
export const roomIds = () => db.rooms.map((r) => r.id);

// ---------- Œuvres ----------
export function searchExhibits(o: { q?: string; room?: string; from?: number; to?: number; sort?: "year" | "memory"; limit?: number }) {
  const q = (o.q ?? "").toLowerCase();
  const list = visible()
    .filter((e) => !q || `${e.title} ${e.summary} ${e.inventors} ${e.funFact}`.toLowerCase().includes(q))
    .filter((e) => !o.room || e.room === o.room)
    .filter((e) => e.year >= (o.from ?? 2006) && e.year <= (o.to ?? 2046))
    .map(view);
  list.sort(o.sort === "memory" ? (a, b) => a.memory - b.memory : (a, b) => a.year - b.year);
  return list.slice(0, Math.min(o.limit ?? 50, 50));
}
export function getExhibit(id: number) {
  const e = visible().find((x) => x.id === id);
  if (!e) throw new NotFound("Œuvre introuvable");
  return view(e);
}

/** Raviver un souvenir : la mémoire repart à 100 %, avec éventuellement un récit. */
export function reviveExhibit(id: number, story?: { text: string; by: Story["by"]; author: string }) {
  const e = visible().find((x) => x.id === id);
  if (!e) throw new NotFound("Œuvre introuvable");
  e.lastRevivedAt = new Date().toISOString();
  if (story?.text) {
    e.stories.unshift({ ...story, text: story.text.slice(0, 600), author: story.author.slice(0, 40), at: e.lastRevivedAt });
    e.stories = e.stories.slice(0, 10);
  }
  save();
  return view(e);
}

// ---------- Visites guidées ----------
export function createTour(t: { title: string; visitor?: string; theme?: string; exhibitIds: number[]; createdBy: Tour["createdBy"] }) {
  if (t.exhibitIds.length < 2 || t.exhibitIds.length > 8) throw new Invalid("Une visite contient 2 à 8 œuvres");
  const unknown = t.exhibitIds.filter((id) => !visible().some((e) => e.id === id));
  if (unknown.length) throw new Invalid(`Œuvres inconnues : ${unknown.join(", ")}`);
  const tour: Tour = {
    id: Math.random().toString(36).slice(2, 8),
    title: t.title.slice(0, 80),
    visitor: (t.visitor || "Tout public").slice(0, 40),
    theme: (t.theme ?? "").slice(0, 200),
    exhibitIds: [...new Set(t.exhibitIds)],
    createdBy: t.createdBy,
    createdAt: new Date().toISOString(),
  };
  db.tours.unshift(tour);
  save();
  return tour;
}
export const listTours = () => db.tours;
export function getTour(id: string) {
  const t = db.tours.find((x) => x.id === id);
  if (!t) throw new NotFound("Visite introuvable");
  return { ...t, exhibits: t.exhibitIds.map((i) => db.exhibits.find((e) => e.id === i)).filter((e): e is Exhibit => !!e).map(view) };
}

// ---------- Propositions (modérées par un humain) ----------
export function proposeExhibit(p: { title: string; year: number; room: string; inventors?: string; summary: string; emoji?: string; submittedBy: string }) {
  if (!roomIds().includes(p.room)) throw new Invalid("Salle inconnue");
  const e: Exhibit = {
    id: Math.max(...db.exhibits.map((x) => x.id)) + 1,
    emoji: p.emoji || "✨",
    title: p.title.slice(0, 80),
    year: p.year,
    room: p.room,
    inventors: (p.inventors || "Inconnu").slice(0, 100),
    summary: p.summary.slice(0, 500),
    funFact: "",
    status: "en_attente",
    lastRevivedAt: new Date().toISOString(),
    stories: [],
    submittedBy: p.submittedBy,
  };
  db.exhibits.push(e);
  save();
  return { id: e.id, status: e.status };
}
export const listPending = () => db.exhibits.filter((e) => e.status === "en_attente");
export function moderate(id: number, decision: "approve" | "reject") {
  const e = db.exhibits.find((x) => x.id === id && x.status === "en_attente");
  if (!e) throw new NotFound("Proposition introuvable");
  e.status = decision === "approve" ? "expose" : "refuse";
  e.lastRevivedAt = new Date().toISOString();
  save();
  return { id: e.id, status: e.status };
}

export function stats() {
  const v = visible().map(view);
  return {
    exhibits: v.length,
    rooms: db.rooms.length,
    tours: db.tours.length,
    toursByAi: db.tours.filter((t) => t.createdBy === "ia").length,
    averageMemory: v.length ? Math.round(v.reduce((s, e) => s + e.memory, 0) / v.length) : 0,
    fading: v.filter((e) => e.memory < 40).length,
  };
}
