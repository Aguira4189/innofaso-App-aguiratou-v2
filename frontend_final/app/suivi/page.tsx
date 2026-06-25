"use client";

import { useEffect, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4001";

export default function SuiviPage() {
  const [evo, setEvo]       = useState<any[]>([]);
  const [mesures, setMesures] = useState<any[]>([]);
  const [total, setTotal]   = useState(0);
  const [loading, setLoading] = useState(true);
  const [parametre, setParametre] = useState("enterobacteries");
  const [filtreResultat, setFiltreResultat] = useState("all");
  const [filtreZone, setFiltreZone] = useState("all");
  const [semaines, setSemaines] = useState<any[]>([]);
  const [filtreSemaine, setFiltreSemaine] = useState("all");

  useEffect(() => {
    fetch(`${API}/api/mesures/semaines`)
      .then(r => r.json()).then(setSemaines).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ parametre, limit: "100" });
    if (filtreResultat !== "all") params.set("resultat", filtreResultat);
    if (filtreZone !== "all") params.set("zone", filtreZone);
    if (filtreSemaine !== "all") {
      const [s, a] = filtreSemaine.split("-");
      params.set("semaine", s); params.set("annee", a);
    }

    Promise.all([
      fetch(`${API}/api/mesures/evolution?parametre=${parametre}`).then(r => r.json()),
      fetch(`${API}/api/mesures/historique?${params}`).then(r => r.json()),
    ]).then(([e, h]) => {
      setEvo(Array.isArray(e) ? e : []);
      setMesures(h.rows ?? []);
      setTotal(h.total ?? 0);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [parametre, filtreResultat, filtreZone, filtreSemaine]);

  const zones = [...new Set(mesures.map((m: any) => m.zone_id))].filter(Boolean);

  return (
    <>
      <section>
        <h1>Suivi &amp; analyses</h1>
        <p>Historique complet des mesures microbiologiques et tendances par semaine</p>
      </section>

      {/* Évolution */}
      <section>
        <div className="section-label">Évolution par semaine</div>
        <div className="card">
          {evo.length === 0 ? (
            <p style={{ color: "#3a4557", padding: "20px 0", textAlign: "center" }}>
              Aucune donnée — importer des bulletins labo d'abord.
            </p>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Semaine</th><th>Année</th><th>Type</th>
                  <th>SC</th><th>NS</th><th>N2</th>
                  <th>Total</th><th>Conformité</th>
                </tr>
              </thead>
              <tbody>
                {[...evo].reverse().map((r: any, i: number) => {
                  const tx = r.taux_conformite ?? 0;
                  const txColor = tx >= 80 ? "#4ade80" : tx >= 60 ? "#fbbf24" : "#fc8585";
                  return (
                    <tr key={i}>
                      <td style={{ fontWeight: 500 }}>S{r.semaine}</td>
                      <td style={{ color: "#3a4557" }}>{r.annee}</td>
                      <td style={{ color: "#3a4557" }}>{r.type_prelevement ?? "—"}</td>
                      <td><span className="chip chip-success">{r.sc}</span></td>
                      <td><span className="chip chip-warning">{r.ns}</span></td>
                      <td><span className="chip chip-danger">{r.n2}</span></td>
                      <td style={{ color: "#6b7a90" }}>{r.total}</td>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <div style={{ width: 60, height: 4, background: "rgba(255,255,255,.06)", borderRadius: 2, overflow: "hidden" }}>
                            <div style={{ width: `${tx}%`, height: "100%", background: txColor, borderRadius: 2 }} />
                          </div>
                          <span style={{ fontSize: 11, color: txColor, fontWeight: 600 }}>{tx}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {/* Historique détaillé */}
      <section>
        <div className="section-label">Historique détaillé</div>
        <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
          <select className="form-select" value={parametre} onChange={e => setParametre(e.target.value)}>
            <option value="enterobacteries">Entérobactéries (EB)</option>
            <option value="salmonelles">Salmonelles</option>
          </select>
          <select className="form-select" value={filtreResultat} onChange={e => setFiltreResultat(e.target.value)}>
            <option value="all">Tous résultats</option>
            <option value="SC">SC — Conforme</option>
            <option value="NS">NS — Surveillance</option>
            <option value="N2">N2 — Non conforme</option>
          </select>
          <select className="form-select" value={filtreSemaine} onChange={e => setFiltreSemaine(e.target.value)}>
            <option value="all">Toutes semaines</option>
            {semaines.map((s: any) => (
              <option key={`${s.semaine}-${s.annee}`} value={`${s.semaine}-${s.annee}`}>
                S{s.semaine}/{s.annee} ({s.type_prelevement})
              </option>
            ))}
          </select>
          <span style={{ fontSize: 12, color: "#3a4557", alignSelf: "center", marginLeft: "auto" }}>
            {total} mesure(s)
          </span>
        </div>
        <div className="card">
          {loading ? <p>Chargement…</p> : mesures.length === 0 ? (
            <p style={{ color: "#3a4557", padding: "20px 0", textAlign: "center" }}>
              Aucune mesure pour ces critères.
            </p>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Code</th><th>Point</th><th>Zone</th>
                  <th>S/Année</th><th>Type</th>
                  <th>Résultat</th><th>Valeur</th><th>Seuil</th>
                </tr>
              </thead>
              <tbody>
                {mesures.map((m: any, i: number) => (
                  <tr key={i}>
                    <td style={{ color: "#6b7a90" }}>{m.point_code}</td>
                    <td style={{ maxWidth: 180, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {m.point_nom}
                    </td>
                    <td style={{ color: "#3a4557" }}>{m.zone}</td>
                    <td style={{ color: "#3a4557" }}>S{m.semaine}/{m.annee}</td>
                    <td style={{ color: "#3a4557", fontSize: 11 }}>{m.type_prelevement ?? "—"}</td>
                    <td>
                      <span className={`tag ${m.resultat === "SC" ? "tag-sc" : m.resultat === "NS" ? "tag-ns" : m.resultat === "N2" ? "tag-n2" : ""}`}>
                        {m.resultat ?? "—"}
                      </span>
                    </td>
                    <td style={{ color: "#6b7a90" }}>
                      {m.valeur_ufc !== null ? `${m.valeur_ufc} UFC` : m.detected !== null ? (m.detected ? "Détectée" : "Absente") : "—"}
                    </td>
                    <td style={{ color: "#3a4557" }}>
                      {m.seuil_ufc ? `< ${m.seuil_ufc}` : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </>
  );
}
