import { useCallback, useEffect, useState } from "react";

export type Room = { id: string; name: string; emoji: string; description: string; exhibitCount?: number };
export type Story = { text: string; by: "ia" | "visiteur"; author: string; at: string };
export type Exhibit = {
  id: number; emoji: string; title: string; year: number; room: string; inventors: string;
  summary: string; funFact: string; status: string; memory: number; stories: Story[];
};
export type Tour = { id: string; title: string; visitor: string; theme: string; exhibitIds: number[]; createdBy: "ia" | "visiteur"; createdAt: string };
export type Stats = { exhibits: number; rooms: number; tours: number; toursByAi: number; averageMemory: number; fading: number };

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.details?.join(" · ") ?? body.error ?? "Erreur");
  return body as T;
}

/** Charge des données et les rafraîchit régulièrement : les actions de l'IA apparaissent en direct. */
export function useApi<T>(path: string, refreshMs = 8000) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const reload = useCallback(() => {
    api<T>(path).then((d) => { setData(d); setError(null); }).catch((e) => setError(e.message));
  }, [path]);
  useEffect(() => {
    reload();
    if (!refreshMs) return;
    const t = setInterval(reload, refreshMs);
    return () => clearInterval(t);
  }, [reload, refreshMs]);
  return { data, error, reload };
}
