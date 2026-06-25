"use client";

import { useState, useEffect } from "react";

const API = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4001";

export default function SaisieImportPage() {
  const [file, setFile]               = useState<File | null>(null);
  const [preview, setPreview]         = useState<any>(null);
  const [importResult, setImportResult] = useState<any>(null);
  const [loadingPv, setLoadingPv]     = useState(false);
  const [loadingImp, setLoadingImp]   = useState(false);
  const [bulletins, setBulletins]     = useState<any[]>([]);
  const [loadingList, setLoadingList] = useState(true);

  useEffect(() => { fetchBulletins(); }, []);

  function fetchBulletins() {
    setLoadingList(true);
    fetch(`${API}/api/bulletins/list`)
      .then(r => r.json())
      .then(d => setBulletins(d.bulletins ?? []))
      .catch(() => setBulletins([]))
      .finally(() => setLoadingList(false));
  }

  async function handlePreview() {
    if (!file) return;
    setLoadingPv(true);
    setPreview(null); setImportResult(null);
    const fd = new FormData(); fd.append("file", file);
    try {
      const r = await fetch(`${API}/api/bulletins/preview`, { method: "POST", body: fd });
      setPreview(await r.json());
    } catch { setPreview({ error: "Erreur de connexion" }); }
    setLoadingPv(false);
  }

  async function handleImport() {
    if (!file) return;
    setLoadingImp(true);
    const fd = new FormData(); fd.append("file", file);
    try {
      const r = await fetch(`${API}/api/bulletins/import`, { method: "POST", body: fd });
      const d = await r.json();
      setImportResult(d);
      if (!d.error) { setPreview(null); setFile(null); fetchBulletins(); }
    } catch { setImportResult({ error: "Erreur import" }); }
    setLoadingImp(false);
  }

  async function handleDelete(id: number, ref: string) {
    if (!confirm(`Supprimer le bulletin ${ref} ?`)) return;
    await fetch(`${API}/api/bulletins/${id}`, { method: "DELETE" });
    fetchBulletins();
  }

  const tagColor = (r: string) =>
    r === "N2" ? "#e24b4a" : r === "NS" ? "#f59e0b" : "#22c55e";

  return (
    <>
      <section>
        <h1>Saisie &amp; import</h1>
        <p>
          Importez les bulletins d'analyse du laboratoire 2iE (.docx ou .xlsx) —
          les données alimentent toute l'application automatiquement
        </p>
      </section>

      <section>
        <div className="grid-2">

          {/* ── Import ── */}
          <div>
            <div className="section-label">Importer un bulletin labo</div>
            <div className="card">
              {/* Drop zone */}
              <div
                className="drop-zone"
                onClick={() => document.getElementById("fi")?.click()}
              >
                <div style={{ fontSize: 26, color: "#2d3a50", marginBottom: 10 }}>↑</div>
                <div style={{ fontSize: 13, fontWeight: 500, color: "#6b7a90", marginBottom: 4 }}>
                  {file ? file.name : "Déposer le bulletin ici"}
                </div>
                <div style={{ fontSize: 11, color: "#2d3a50" }}>
                  {file
                    ? `${(file.size / 1024).toFixed(1)} Ko — prêt pour prévisualisation`
                    : "Bulletins EB ou Salmo · .docx ou .xlsx"}
                </div>
                <input
                  id="fi" type="file" accept=".docx,.xlsx,.xls"
                  style={{ display: "none" }}
                  onChange={e => {
                    setFile(e.target.files?.[0] || null);
                    setPreview(null); setImportResult(null);
                  }}
                />
              </div>

              {file && !preview && !importResult && (
                <div style={{ marginTop: 12 }}>
                  <button className="btn-primary" onClick={handlePreview} disabled={loadingPv}>
                    {loadingPv ? "Analyse en cours…" : "Prévisualiser"}
                  </button>
                </div>
              )}

              {/* Aperçu */}
              {preview && !preview.error && (
                <div style={{ marginTop: 14 }}>
                  <div style={{
                    background: "#0b0f17", borderRadius: 7, padding: "8px 12px",
                    border: "0.5px solid rgba(255,255,255,0.06)", marginBottom: 12,
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                  }}>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 500, color: "#c8d4e0" }}>
                        {preview.parametre === "enterobacteries" ? "Entérobactéries" : "Salmonelles"}
                        {" · "}Semaine {preview.semaine}/{preview.annee}
                        {" · "}{preview.typePrelevement}
                      </div>
                      <div style={{ fontSize: 11, color: "#3a4557" }}>
                        Réf : {preview.referenceBulletin}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 6 }}>
                      <span className="chip chip-success">{preview.lignes_connues} connus</span>
                      {preview.lignes_inconnues > 0 && (
                        <span className="chip chip-warning">{preview.lignes_inconnues} inconnus</span>
                      )}
                    </div>
                  </div>

                  <table className="data-table" style={{ marginBottom: 12 }}>
                    <thead>
                      <tr><th>Code</th><th>Résultat</th><th>UFC</th><th>Statut</th></tr>
                    </thead>
                    <tbody>
                      {(preview.apercu ?? []).map((l: any, i: number) => (
                        <tr key={i}>
                          <td style={{ color: "#6b7a90" }}>{l.pointCode}</td>
                          <td>
                            <span className={`tag ${l.resultat === "SC" ? "tag-sc" : l.resultat === "NS" ? "tag-ns" : l.resultat === "N2" ? "tag-n2" : ""}`}>
                              {l.resultat ?? "—"}
                            </span>
                          </td>
                          <td style={{ color: "#6b7a90" }}>
                            {l.valeurUfc !== null ? `${l.valeurUfc} UFC` : l.detected !== null ? (l.detected ? "Détectée" : "Non détectée") : "—"}
                          </td>
                          <td>
                            <span style={{ fontSize: 10, color: l.connu ? "#4ade80" : "#fbbf24" }}>
                              {l.connu ? "✓" : "⚠ inconnu"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {(preview.tous?.length ?? 0) > 10 && (
                    <p style={{ marginBottom: 12 }}>
                      + {preview.tous.length - 10} autres lignes
                    </p>
                  )}

                  <div style={{ display: "flex", gap: 8 }}>
                    <button className="btn-primary" onClick={handleImport} disabled={loadingImp}>
                      {loadingImp ? "Import en cours…" : `Confirmer l'import (${preview.lignes_connues} points)`}
                    </button>
                    <button className="btn-secondary" onClick={() => { setPreview(null); setFile(null); }}>
                      Annuler
                    </button>
                  </div>
                </div>
              )}

              {preview?.error && (
                <div style={{ marginTop: 12, padding: "10px 12px", background: "rgba(226,75,74,0.08)", borderRadius: 6, fontSize: 12, color: "#fc8585" }}>
                  {preview.error}
                </div>
              )}

              {/* Résultat import */}
              {importResult && (
                <div style={{
                  marginTop: 14, padding: "12px 14px", borderRadius: 7,
                  background: importResult.error ? "rgba(226,75,74,0.08)" : "rgba(34,197,94,0.08)",
                  border: `0.5px solid ${importResult.error ? "rgba(226,75,74,0.2)" : "rgba(34,197,94,0.2)"}`,
                }}>
                  {importResult.error ? (
                    <div style={{ color: "#fc8585", fontSize: 12 }}>{importResult.error}</div>
                  ) : (
                    <>
                      <div style={{ fontSize: 13, fontWeight: 600, color: "#4ade80", marginBottom: 6 }}>
                        ✓ Import réussi — {importResult.lignes_importees} mesure(s) enregistrée(s)
                      </div>
                      {importResult.alertes_generees > 0 && (
                        <div style={{ fontSize: 12, color: "#fbbf24" }}>
                          {importResult.alertes_generees} alerte(s) générée(s) automatiquement
                        </div>
                      )}
                      {importResult.erreurs?.length > 0 && (
                        <div style={{ fontSize: 11, color: "#6b7a90", marginTop: 4 }}>
                          {importResult.erreurs.length} point(s) non reconnu(s) : {" "}
                          {importResult.erreurs.slice(0,5).map((e: any) => e.code).join(", ")}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* ── Info droite ── */}
          <div>
            <div className="section-label">Comment ça fonctionne</div>
            <div className="card" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {[
                ["1", "Téléchargez le bulletin du laboratoire 2iE (.docx ou .xlsx)"],
                ["2", "Prévisualisez les données avant de confirmer"],
                ["3", "L'import alimente automatiquement le dashboard, la cartographie, les alertes et l'historique"],
                ["4", "Les alertes NS et N2 sont générées automatiquement"],
              ].map(([n, t]) => (
                <div key={n} style={{ display: "flex", gap: 10 }}>
                  <div style={{
                    width: 22, height: 22, borderRadius: "50%", flexShrink: 0,
                    background: "#1a6bff", display: "flex", alignItems: "center",
                    justifyContent: "center", fontSize: 11, fontWeight: 700, color: "#fff",
                  }}>{n}</div>
                  <div style={{ fontSize: 12, color: "#6b7a90", lineHeight: 1.5 }}>{t}</div>
                </div>
              ))}

              <div style={{ marginTop: 4, padding: "10px 12px", background: "rgba(26,107,255,0.06)", borderRadius: 7, border: "0.5px solid rgba(26,107,255,0.15)" }}>
                <div style={{ fontSize: 11, color: "#60a5ff", fontWeight: 500, marginBottom: 3 }}>Formats supportés</div>
                <div style={{ fontSize: 11, color: "#6b7a90" }}>
                  Bulletins EB et Salmonelles du laboratoire 2iE (.docx)<br />
                  Fichiers de suivi Excel (.xlsx)
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Historique bulletins ── */}
      <section>
        <div className="section-label">Bulletins importés</div>
        <div className="card">
          {loadingList ? (
            <p>Chargement…</p>
          ) : bulletins.length === 0 ? (
            <p style={{ color: "#3a4557", textAlign: "center", padding: "24px 0" }}>
              Aucun bulletin importé — commencez par uploader un bulletin labo.
            </p>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Référence</th>
                  <th>Paramètre</th>
                  <th>Semaine</th>
                  <th>Type</th>
                  <th>SC</th><th>NS</th><th>N2</th>
                  <th>Importé le</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {bulletins.map((b: any) => (
                  <tr key={b.id}>
                    <td style={{ fontWeight: 500 }}>{b.reference}</td>
                    <td style={{ color: "#6b7a90" }}>
                      {b.type_parametre === "enterobacteries" ? "EB" : "Salmo"}
                    </td>
                    <td style={{ color: "#6b7a90" }}>S{b.semaine}/{b.annee}</td>
                    <td style={{ color: "#3a4557" }}>{b.type_prelevement}</td>
                    <td><span className="tag tag-sc">{b.nb_conformes}</span></td>
                    <td><span className="tag tag-ns">{b.nb_ns}</span></td>
                    <td><span className="tag tag-n2">{b.nb_n2}</span></td>
                    <td style={{ color: "#3a4557" }}>
                      {new Date(b.date_import).toLocaleDateString("fr-FR")}
                    </td>
                    <td>
                      <button
                        className="btn-ghost"
                        onClick={() => handleDelete(b.id, b.reference)}
                        style={{ color: "#e24b4a", borderColor: "rgba(226,75,74,0.2)" }}
                      >
                        Supprimer
                      </button>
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
