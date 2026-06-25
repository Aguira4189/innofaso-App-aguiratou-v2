// app/lib/api.ts — connecté au nouveau backend v2

const BASE = (
  process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4001"
).replace(/\/$/, "");

function buildUrl(path: string): string {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  const apiPath = cleanPath.startsWith("/api/") ? cleanPath : `/api${cleanPath}`;
  return `${BASE}${apiPath}`;
}

async function safeText(res: Response): Promise<string> {
  try { return await res.text(); } catch { return ""; }
}

export async function apiGet<T = any>(path: string): Promise<T> {
  const url = buildUrl(path);
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    const body = await safeText(res);
    throw new Error(`API ${res.status} — ${url}\n${body}`);
  }
  return res.json();
}

export async function apiPost<T = any, B = any>(path: string, body: B): Promise<T> {
  const url = buildUrl(path);
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const b = await safeText(res);
    throw new Error(`API ${res.status} — ${url}\n${b}`);
  }
  return res.json();
}

// ── Helpers spécifiques au nouveau backend ─────────────────

/** Dernier résultat EB d'un point par son code (ex: "1.2.1") */
export async function getLastResult(pointCode: string) {
  return apiGet<{ resultat: string; valeur_ufc: number | null }>(
    `/points/${pointCode}`
  ).then(d => ({
    resultat: (d as any).dernier_resultat ?? "NONE",
    valeur_ufc: (d as any).derniere_valeur ?? null,
  })).catch(() => ({ resultat: "NONE", valeur_ufc: null }));
}

/** Historique complet d'un point */
export async function getHistoriquePoint(pointCode: string) {
  return apiGet(`/points/${pointCode}`).then((d: any) => d.historique ?? []);
}

/** Évolution SC/NS/N2 par semaine */
export async function getEvolution(parametre = "enterobacteries") {
  return apiGet(`/mesures/evolution?parametre=${parametre}`);
}
