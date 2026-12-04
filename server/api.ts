// API REST du site (utilisée par le frontend React).
import { Router, type Request, type Response, type NextFunction } from "express";
import { z } from "zod";
import * as store from "./store.js";

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "admin";
export const api = Router();

// Petit limiteur de requêtes pour les actions publiques (anti-spam).
const hits = new Map<string, number[]>();
function rateLimit(max: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const key = `${req.ip}:${req.path}`;
    const now = Date.now();
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    if (recent.length >= max) return void res.status(429).json({ error: "Trop de requêtes, réessaie dans un instant." });
    recent.push(now);
    hits.set(key, recent);
    next();
  };
}
function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (req.headers["x-admin-password"] !== ADMIN_PASSWORD) return void res.status(401).json({ error: "Mot de passe administrateur requis" });
  next();
}
const num = (v: unknown) => (v === undefined || v === "" ? undefined : Number(v));

api.get("/stats", (_req, res) => { res.json(store.stats()); });
api.get("/rooms", (_req, res) => { res.json(store.listRooms()); });
api.get("/rooms/:id", (req, res) => { res.json(store.getRoom(req.params.id)); });

api.get("/exhibits", (req, res) => {
  res.json(store.searchExhibits({
    q: req.query.q ? String(req.query.q) : undefined,
    room: req.query.room ? String(req.query.room) : undefined,
    from: num(req.query.from), to: num(req.query.to),
    sort: req.query.sort === "memory" ? "memory" : "year",
    limit: num(req.query.limit),
  }));
});
api.get("/exhibits/:id", (req, res) => { res.json(store.getExhibit(Number(req.params.id))); });

const reviveSchema = z.object({ text: z.string().trim().max(600).optional(), author: z.string().trim().max(40).optional() });
api.post("/exhibits/:id/revive", rateLimit(5, 60_000), (req, res) => {
  const b = reviveSchema.parse(req.body ?? {});
  res.json(store.reviveExhibit(Number(req.params.id), b.text ? { text: b.text, by: "visiteur", author: b.author || "Un visiteur" } : undefined));
});

api.get("/tours", (_req, res) => { res.json(store.listTours()); });
api.get("/tours/:id", (req, res) => { res.json(store.getTour(req.params.id)); });

const proposalSchema = z.object({
  title: z.string().trim().min(5).max(80),
  year: z.coerce.number().int().min(2006).max(2046),
  room: z.string(),
  inventors: z.string().trim().max(100).optional(),
  summary: z.string().trim().min(20).max(500),
  emoji: z.string().max(8).optional(),
});
api.post("/proposals", rateLimit(3, 60_000), (req, res) => {
  res.json(store.proposeExhibit({ ...proposalSchema.parse(req.body), submittedBy: "visiteur" }));
});

// Modération : réservée aux humains (aucun outil MCP n'y a accès).
api.get("/admin/proposals", requireAdmin, (_req, res) => { res.json(store.listPending()); });
api.post("/admin/proposals/:id/:decision", requireAdmin, (req, res) => {
  const d = req.params.decision;
  if (d !== "approve" && d !== "reject") return void res.status(400).json({ error: "Décision invalide" });
  res.json(store.moderate(Number(req.params.id), d));
});

// Gestion des erreurs
api.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof store.NotFound) return void res.status(404).json({ error: err.message });
  if (err instanceof store.Invalid) return void res.status(400).json({ error: err.message });
  if (err instanceof z.ZodError) return void res.status(400).json({ error: "Données invalides", details: err.issues.map((i) => `${i.path.join(".")}: ${i.message}`) });
  console.error(err);
  res.status(500).json({ error: "Erreur serveur" });
});
