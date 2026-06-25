"use client";
import { useEffect, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4001";

export default function AdministrationPage() {
  const [points, setPoints]   = useState<any[]>([]);
  const [alertes, setAlertes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`${API}/api/points`).then(r => r.json()).catch(() => []),
      fetch(`${API}/api/alertes`).then(r => r.json()).catch(() => []),
    ]).then(([p, a]) => {
      setPoints(Array.isArray(p) ? p : []);
      setAlertes(Array.isArray(a) ? a : []);
      setLoading(false);
    });
  }, []);

  if (loading) return <p style={{ color: "#6b7a90" }}>Chargement…</p>;

  // ── Grouper les points par zone ──────────────────────────
  const zonesMap = new Map<string, { zone_id: string; zone_nom: string; points: any[] }>();
  for (const p of points) {
    if (!zonesMap.has(p.zone_id)) {
      zonesMap.set(p.zone_id, {
        zone_id: p.zone_id,
        zone_nom: p.zone_nom,
        points: [],
      });
    }
    zonesMap.get(p.zone_id)!.points.push(p);
  }
  const zones = Array.from(zonesMap.values());

  // ── Stats globales ───────────────────────────────────────
  const totalPoints  = points.length;
  const totalZones   = zones.length;
  const crits        = alertes.filter(a => a.niveau === "critique");
  const warns        = alertes.filter(a => a.niveau === "attention");
  const pointsN2     = points.filter(p => p.dernier_resultat === "N2");
  const pointsNS     = points.filter(p => p.dernier_resultat === "NS");
  const pointsSC     = points.filter(p => p.dernier_resultat === "SC");
  const pointsSansDonnees = points.filter(p => !p.dernier_resultat);

  return (
    <>
      <section>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <h1>Administration</h1>
            <p>Zones, points de prélèvement et synthèse des alertes</p>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <span className="chip chip-info">{totalZones} zones</span>
            <span className="chip chip-info">{totalPoints} points</span>
            {alertes.length > 0 && (
              <span className="chip chip-danger">{alertes.length} alerte{alertes.length > 1 ? "s" : ""}</span>
            )}
          </div>
        </div>
      </section>

      {/* ── Synthèse globale ── */}
      <section>
        <div className="grid-4">
          <div className="kpi-card info">
            <div className="kpi-label">Zones configurées</div>
            <div className="kpi-value">{totalZones}</div>
            <div className="kpi-sub">Issues de sampling_points</div>
          </div>
          <div className="kpi-card success">
            <div className="kpi-label">Points conformes</div>
            <div className="kpi-value" style={{ color: "#4ade80" }}>{pointsSC.length}</div>
            <div className="kpi-sub">Dernier résultat SC</div>
          </div>
          <div className="kpi-card warning">
            <div className="kpi-label">Points surveillance</div>
            <div className="kpi-value" style={{ color: "#fbbf24" }}>{pointsNS.length}</div>
            <div className="kpi-sub">Dernier résultat NS</div>
          </div>
          <div className="kpi-card danger">
            <div className="kpi-label">Points non conformes</div>
            <div className="kpi-value" style={{ color: "#fc8585" }}>{pointsN2.length}</div>
            <div className="kpi-sub">Dernier résultat N2</div>
          </div>
        </div>
      </section>

      <section>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 16 }}>

          {/* ── Zones et points ── */}
          <div>
            <div className="section-label">
              Zones et points de prélèvement ({totalZones} zones · {totalPoints} points)
            </div>

            {zones.length === 0 ? (
              <div className="card">
                <p style={{ color: "#3a4557", textAlign: "center", padding: "24px 0" }}>
                  Aucun point de prélèvement en base.
                </p>
              </div>
            ) : (
              zones.map(z => {
                const zN2 = z.points.filter(p => p.dernier_resultat === "N2").length;
                const zNS = z.points.filter(p => p.dernier_resultat === "NS").length;
                const zSC = z.points.filter(p => p.dernier_resultat === "SC").length;
                const statut = zN2 > 0 ? "N2" : zNS > 0 ? "NS" : zSC > 0 ? "SC" : null;
                const statutColor = statut === "N2" ? "#e24b4a"
                  : statut === "NS" ? "#f59e0b"
                  : statut === "SC" ? "#22c55e"
                  : "#3a4557";

                return (
                  <div key={z.zone_id} className="card" style={{
                    marginBottom: 8,
                    borderLeft: statut === "N2"
                      ? "2px solid #e24b4a"
                      : statut === "NS"
                      ? "2px solid #f59e0b"
                      : "2px solid transparent",
                    borderRadius: "0 10px 10px 0",
                  }}>
                    {/* En-tête zone */}
                    <div style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: 8,
                    }}>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: "#e0e6f0" }}>
                          {z.zone_nom}
                          <span style={{ color: "#3a4557", fontWeight: 400, fontSize: 11, marginLeft: 8 }}>
                            {z.zone_id}
                          </span>
                        </div>
                        <div style={{ fontSize: 11, color: "#3a4557", marginTop: 2 }}>
                          {z.points.length} point{z.points.length > 1 ? "s" : ""}
                          {" · "}Seuil EB : {z.points[0]?.seuil_eb ?? "—"} UFC/cm²
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: 5, alignItems: "center" }}>
                        {zSC > 0 && <span className="chip chip-success">{zSC} SC</span>}
                        {zNS > 0 && <span className="chip chip-warning">{zNS} NS</span>}
                        {zN2 > 0 && <span className="chip chip-danger">{zN2} N2</span>}
                        {statut === null && (
                          <span style={{ fontSize: 10, color: "#3a4557" }}>Sans données</span>
                        )}
                      </div>
                    </div>

                    {/* Points de la zone */}
                    <div style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
                      gap: 4,
                    }}>
                      {z.points.map((p: any) => {
                        const c = p.dernier_resultat === "N2" ? "#e24b4a"
                          : p.dernier_resultat === "NS" ? "#f59e0b"
                          : p.dernier_resultat === "SC" ? "#22c55e"
                          : "#3a4557";
                        return (
                          <div key={p.code} style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 6,
                            padding: "4px 6px",
                            borderRadius: 5,
                            background: "rgba(255,255,255,0.02)",
                            border: "0.5px solid rgba(255,255,255,0.04)",
                          }}>
                            <span style={{
                              width: 6, height: 6, borderRadius: "50%",
                              background: c, flexShrink: 0,
                            }} />
                            <span style={{ fontSize: 10, color: "#6b7a90", flexShrink: 0 }}>
                              {p.code}
                            </span>
                            <span style={{
                              fontSize: 10, color: "#c8d4e0",
                              overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                            }}>
                              {p.nom}
                            </span>
                            {p.dernier_resultat && (
                              <span style={{
                                fontSize: 9, fontWeight: 700, color: c,
                                marginLeft: "auto", flexShrink: 0,
                              }}>
                                {p.dernier_resultat}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* ── Panneau droit ── */}
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>

            {/* Synthèse numérique */}
            <div>
              <div className="section-label">Synthèse</div>
              <div className="card">
                {[
                  ["Zones",              totalZones,              "#f0f4ff"],
                  ["Points total",       totalPoints,             "#f0f4ff"],
                  ["Sans données",       pointsSansDonnees.length,"#3a4557"],
                  ["SC — Conformes",     pointsSC.length,         "#4ade80"],
                  ["NS — Surveillance",  pointsNS.length,         "#fbbf24"],
                  ["N2 — Non conformes", pointsN2.length,         "#fc8585"],
                  ["Alertes critiques",  crits.length,            crits.length > 0 ? "#fc8585" : "#3a4557"],
                  ["Alertes attention",  warns.length,            warns.length > 0 ? "#fbbf24" : "#3a4557"],
                ].map(([label, val, color]) => (
                  <div key={String(label)} className="stat-row">
                    <span style={{ color: "#6b7a90" }}>{label}</span>
                    <span style={{ color: String(color), fontWeight: 600 }}>{val}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Alertes actives */}
            <div>
              <div className="section-label">Alertes actives ({alertes.length})</div>
              <div className="card">
                {alertes.length === 0 ? (
                  <p style={{ color: "#3a4557", textAlign: "center", padding: "12px 0" }}>
                    Aucune alerte active.
                  </p>
                ) : (
                  alertes.slice(0, 8).map((a: any) => (
                    <div key={a.id} style={{
                      display: "flex", alignItems: "flex-start", gap: 8,
                      padding: "8px 0",
                      borderBottom: "0.5px solid rgba(255,255,255,0.04)",
                    }}>
                      <div style={{
                        width: 24, height: 24, borderRadius: "50%", flexShrink: 0,
                        background: a.niveau === "critique"
                          ? "rgba(226,75,74,0.12)" : "rgba(245,158,11,0.1)",
                        color: a.niveau === "critique" ? "#fc8585" : "#fbbf24",
                        display: "flex", alignItems: "center",
                        justifyContent: "center", fontSize: 11, fontWeight: 700,
                      }}>!</div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 11, fontWeight: 500, color: "#c8d4e0" }}>
                          {a.point_code} — {a.point_nom}
                        </div>
                        <div style={{
                          fontSize: 10,
                          color: a.niveau === "critique" ? "#fc8585" : "#fbbf24",
                        }}>
                          {a.niveau} · S{a.semaine}/{a.annee}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}