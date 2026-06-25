"use client";

import { useEffect, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4001";

function Tag({ r }: { r: string }) {
  const cls = r === "SC" ? "tag-sc" : r === "NS" ? "tag-ns" : "tag-n2";
  return <span className={`tag ${cls}`}>{r}</span>;
}

function IshRing({ value }: { value: number }) {
  const color = value >= 80 ? "#22c55e" : value >= 60 ? "#f59e0b" : "#e24b4a";
  const label = value >= 80 ? "Bon" : value >= 60 ? "Moyen" : "Critique";
  const r = 18, circ = 2 * Math.PI * r;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{ textAlign: "right" }}>
        <div style={{ fontSize: 10, color: "#3a4557", textTransform: "uppercase", letterSpacing: ".07em" }}>Indice sanitaire</div>
        <div style={{ fontSize: 11, color, marginTop: 2 }}>{label}</div>
      </div>
      <svg width="46" height="46" viewBox="0 0 46 46">
        <circle cx="23" cy="23" r={r} fill="none" stroke="rgba(255,255,255,.05)" strokeWidth="4" />
        <circle cx="23" cy="23" r={r} fill="none" stroke={color} strokeWidth="4"
          strokeDasharray={circ} strokeDashoffset={circ - (circ * value) / 100}
          strokeLinecap="round" transform="rotate(-90 23 23)" />
        <text x="23" y="27" textAnchor="middle" fontSize="11" fontWeight="700"
          fill="#f0f4ff" fontFamily="Inter,sans-serif">{value}</text>
      </svg>
    </div>
  );
}

function KpiCard({ label, value, color, accent, sub, pct }: any) {
  const fills: any = { danger: "#e24b4a", warning: "#f59e0b", success: "#22c55e", info: "#1a6bff" };
  return (
    <div className={`kpi-card ${accent}`}>
      <div className="kpi-label">{label}</div>
      <div className="kpi-value" style={{ color }}>{value}</div>
      <div className="kpi-sub">{sub}</div>
      <div className="kpi-bar">
        <div className="kpi-fill" style={{ width: `${Math.min(pct ?? 0, 100)}%`, background: fills[accent] }} />
      </div>
    </div>
  );
}

function EvoBars({ data }: { data: any[] }) {
  if (!data.length) return <p style={{ color: "#3a4557" }}>Aucune donnée — importez un bulletin.</p>;
  const maxV = Math.max(...data.map(d => (d.sc || 0) + (d.ns || 0) + (d.n2 || 0)), 1);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 130 }}>
      {data.map((d, i) => {
        const tot = (d.sc||0)+(d.ns||0)+(d.n2||0);
        const h = Math.round((tot/maxV)*110);
        return (
          <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
            <div style={{ display: "flex", flexDirection: "column", width: "100%", height: h, gap: 1 }}>
              {d.n2>0 && <div style={{ flex: d.n2, background:"rgba(226,75,74,.72)", borderRadius:"2px 2px 0 0" }} />}
              {d.ns>0 && <div style={{ flex: d.ns, background:"rgba(245,158,11,.7)" }} />}
              {d.sc>0 && <div style={{ flex: d.sc, background:"rgba(34,197,94,.65)", borderRadius: d.n2===0&&d.ns===0?"2px 2px 0 0":0 }} />}
            </div>
            <span style={{ fontSize: 9, color: "#3a4557" }}>S{d.semaine}</span>
          </div>
        );
      })}
      <div style={{ display:"flex", flexDirection:"column", gap:3, marginLeft:6, paddingBottom:16 }}>
        {[["#22c55e","SC"],["#f59e0b","NS"],["#e24b4a","N2"]].map(([c,l])=>(
          <div key={l} style={{ display:"flex", alignItems:"center", gap:4, fontSize:10, color:"#6b7a90" }}>
            <span style={{ width:6,height:6,borderRadius:2,background:c,display:"inline-block" }} />{l}
          </div>
        ))}
      </div>
    </div>
  );
}

function DonutChart({ sc, ns, n2 }: { sc:number;ns:number;n2:number }) {
  const total = (sc||0)+(ns||0)+(n2||0);
  if (!total) return <p style={{ color:"#3a4557" }}>Aucune donnée.</p>;
  const pct = Math.round(((sc||0)/total)*100);
  const r=38, cx=50, cy=50, circ=2*Math.PI*r;
  let off=0;
  const segs = [
    {val:sc||0,color:"rgba(34,197,94,.78)"},{val:ns||0,color:"rgba(245,158,11,.75)"},{val:n2||0,color:"rgba(226,75,74,.8)"},
  ].map(s=>{ const seg={...s,off,len:(s.val/total)*circ}; off+=seg.len; return seg; });
  return (
    <div style={{ display:"flex", alignItems:"center", gap:18 }}>
      <svg width="100" height="100" viewBox="0 0 100 100" style={{ flexShrink:0 }}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,.04)" strokeWidth="13" />
        {segs.map((s,i)=>(
          <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={s.color} strokeWidth="13"
            strokeDasharray={`${s.len} ${circ-s.len}`} strokeDashoffset={-s.off}
            transform={`rotate(-90 ${cx} ${cy})`} />
        ))}
        <text x={cx} y={cy-4} textAnchor="middle" fontSize="17" fontWeight="700" fill="#f0f4ff" fontFamily="Inter,sans-serif">{pct}%</text>
        <text x={cx} y={cy+11} textAnchor="middle" fontSize="9" fill="#6b7a90" fontFamily="Inter,sans-serif">conforme</text>
      </svg>
      <div style={{ flex:1 }}>
        {[["#22c55e","Conforme",sc||0],["#f59e0b","Attention",ns||0],["#e24b4a","Non conforme",n2||0]].map(([c,l,v])=>(
          <div key={String(l)} className="stat-row">
            <span style={{ display:"flex",alignItems:"center",gap:6,color:"#6b7a90" }}>
              <span style={{ width:7,height:7,borderRadius:"50%",background:String(c),display:"inline-block" }} />{l}
            </span>
            <span style={{ color:"#f0f4ff",fontWeight:600 }}>{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [data, setData]     = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState<string|null>(null);

  useEffect(() => {
    fetch(`${API}/api/dashboard`)
      .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then(d => { setData(d); setLoading(false); })
      .catch(e => { setError(e.message); setLoading(false); });
  }, []);

  if (loading) return <p style={{ color:"#6b7a90" }}>Chargement…</p>;
  if (error)   return (
    <div className="card" style={{ color:"#fc8585" }}>
      <p>Erreur de connexion au backend : {error}</p>
      <p style={{ marginTop:8, color:"#3a4557" }}>Vérifiez que le backend tourne sur {API}</p>
    </div>
  );

  const st = data?.stats || {};
  const evo = (data?.evolution || []).slice(-8);
  const top = data?.topNonConformes || [];
  const alertes = data?.alertesActives || [];
  const dernierBulletin = data?.dernierBulletin;

  const noData = st.total === 0;

  return (
    <>
      <section>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <div>
            <h1>Vue d'ensemble</h1>
            <p>
              {dernierBulletin
                ? `Dernier import : ${dernierBulletin.reference} — S${dernierBulletin.semaine}/${dernierBulletin.annee}`
                : "Aucun bulletin importé — rendez-vous sur Saisie & import"}
            </p>
          </div>
          {data?.sanitaryIndex !== undefined && <IshRing value={data.sanitaryIndex} />}
        </div>
      </section>

      {noData && (
        <div className="card" style={{ textAlign:"center", padding:"32px 0" }}>
          <div style={{ fontSize:28, color:"#2d3a50", marginBottom:12 }}>📂</div>
          <div style={{ fontSize:14, fontWeight:500, color:"#c8d4e0", marginBottom:8 }}>
            Aucune donnée disponible
          </div>
          <div style={{ fontSize:12, color:"#3a4557", marginBottom:16 }}>
            Importez un bulletin labo pour alimenter le dashboard
          </div>
          <a href="/saisie-import" className="btn-primary" style={{ textDecoration:"none", display:"inline-flex" }}>
            Importer un bulletin →
          </a>
        </div>
      )}

      {!noData && (
        <>
          <section>
            <div className="grid-4">
              <KpiCard label="Zones non conformes" accent="danger" color="#fc8585"
                value={st.nonConformes ?? "—"}
                sub={data?.zonesN2?.join(", ") || "Aucune zone N2"}
                pct={st.total>0?(st.nonConformes/st.total)*100:0} />
              <KpiCard label="Alertes actives" accent="warning" color="#fbbf24"
                value={(st.nonConformes||0)+(st.attention||0)}
                sub={`${st.nonConformes||0} critique · ${st.attention||0} attention`}
                pct={st.total>0?((st.nonConformes+st.attention)/st.total)*100:0} />
              <KpiCard label="Points analysés" accent="success" color="#4ade80"
                value={st.total}
                sub={`S${evo[evo.length-1]?.semaine ?? "—"} — dernier import`}
                pct={100} />
              <KpiCard label="Taux de conformité" accent="info" color="#f0f4ff"
                value={`${st.tauxConformite ?? 0}%`}
                sub={`${st.conformes||0} SC · ${st.attention||0} NS · ${st.nonConformes||0} N2`}
                pct={st.tauxConformite ?? 0} />
            </div>
          </section>

          {/* Graphiques */}
          <section>
            <div className="grid-2">
              <div className="card">
                <h2 style={{ marginBottom:3 }}>Évolution microbiologique</h2>
                <p style={{ marginBottom:14 }}>SC / NS / N2 par semaine (EB)</p>
                <EvoBars data={evo} />
              </div>
              <div className="card">
                <h2 style={{ marginBottom:3 }}>Répartition actuelle</h2>
                <p style={{ marginBottom:14 }}>{st.total} points analysés</p>
                <DonutChart sc={st.conformes} ns={st.attention} n2={st.nonConformes} />
              </div>
            </div>
          </section>

          {/* Alertes + Top points */}
          <section>
            <div className="grid-2">
              {/* Alertes */}
              <div className="card">
                <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12 }}>
                  <h2>Alertes actives</h2>
                  <a href="/alertes" style={{ fontSize:11, color:"#1a6bff" }}>Voir toutes →</a>
                </div>
                {alertes.length === 0 ? (
                  <p style={{ color:"#3a4557" }}>Aucune alerte active.</p>
                ) : (
                  alertes.slice(0,5).map((a:any,i:number) => (
                    <div key={i} className="alert-item">
                      <span className={`tag ${a.niveau==="critique"?"tag-n2":"tag-ns"}`}>{a.niveau}</span>
                      <div style={{ flex:1 }}>
                        <div className="alert-title">{a.point_nom}</div>
                        <div className="alert-sub">Point {a.point_code} · {a.zone} · S{a.semaine}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Top non-conformes */}
              <div className="card">
                <h2 style={{ marginBottom:12 }}>Points les plus à risque</h2>
                {top.length === 0 ? (
                  <p style={{ color:"#3a4557" }}>Aucun point non conforme.</p>
                ) : (
                  <table className="data-table">
                    <thead><tr><th>Code</th><th>Point</th><th>Résultat</th><th>UFC</th></tr></thead>
                    <tbody>
                      {top.slice(0,6).map((p:any,i:number)=>(
                        <tr key={i}>
                          <td style={{ color:"#6b7a90" }}>{p.code}</td>
                          <td style={{ fontSize:11 }}>{p.nom}</td>
                          <td><Tag r={p.resultat} /></td>
                          <td style={{ color:"#6b7a90" }}>
                            {p.valeur_ufc!==null?`${p.valeur_ufc} UFC`:"—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </section>

          {/* Salmonelles si détectées */}
          {st.salmoDetectees > 0 && (
            <section>
              <div className="card" style={{ border:"0.5px solid rgba(226,75,74,0.3)", background:"rgba(226,75,74,0.06)" }}>
                <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                  <span style={{ fontSize:20 }}>⚠</span>
                  <div>
                    <div style={{ fontSize:13, fontWeight:600, color:"#fc8585" }}>
                      Salmonelles détectées — {st.salmoDetectees} point(s)
                    </div>
                    <div style={{ fontSize:12, color:"#6b7a90" }}>
                      Action corrective immédiate requise — consulter la page Alertes
                    </div>
                  </div>
                  <a href="/alertes" className="btn-primary" style={{ marginLeft:"auto", textDecoration:"none" }}>
                    Voir les alertes
                  </a>
                </div>
              </div>
            </section>
          )}
        </>
      )}
    </>
  );
}
