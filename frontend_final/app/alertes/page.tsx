"use client";

import { useEffect, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4001";

export default function AlertesPage() {
  const [alertes, setAlertes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchAlertes(); }, []);

  function fetchAlertes() {
    setLoading(true);
    fetch(`${API}/api/alertes`)
      .then(r => r.json())
      .then(d => setAlertes(Array.isArray(d) ? d : []))
      .catch(() => setAlertes([]))
      .finally(() => setLoading(false));
  }

  async function handleResoudre(id: number) {
    await fetch(`${API}/api/alertes/${id}/resoudre`, { method: "PATCH" });
    fetchAlertes();
  }

  const crits = alertes.filter(a => a.niveau === "critique");
  const warns = alertes.filter(a => a.niveau === "attention");

  return (
    <>
      <section>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <h1>Alertes microbiologiques</h1>
            <p>Générées automatiquement à l'import — NS (surveillance) et N2 (non conforme)</p>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <span className="chip chip-danger">{crits.length} critique{crits.length !== 1 ? "s" : ""}</span>
            <span className="chip chip-warning">{warns.length} attention</span>
          </div>
        </div>
      </section>

      <section>
        <div className="card">
          {loading ? <p>Chargement…</p> : alertes.length === 0 ? (
            <p style={{ color: "#3a4557", padding: "32px 0", textAlign: "center" }}>
              Aucune alerte active — situation sanitaire sous contrôle.
            </p>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Niveau</th><th>Paramètre</th>
                  <th>Code</th><th>Point</th><th>Zone</th>
                  <th>Message</th>
                  <th>Semaine</th><th>Date</th><th>Action</th>
                </tr>
              </thead>
              <tbody>
                {alertes.map((a: any) => (
                  <tr key={a.id}>
                    <td>
                      <span className={`tag ${a.niveau === "critique" ? "tag-n2" : "tag-ns"}`}>
                        {a.niveau}
                      </span>
                    </td>
                    <td style={{ color: "#6b7a90", fontSize: 11 }}>
                      {a.parametre === "salmonelles" ? "Salmo" : "EB"}
                    </td>
                    <td style={{ color: "#6b7a90" }}>{a.point_code}</td>
                    <td>{a.point_nom}</td>
                    <td style={{ color: "#3a4557" }}>{a.zone}</td>
                    <td style={{ color: "#6b7a90", fontSize: 11, maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {a.message}
                    </td>
                    <td style={{ color: "#3a4557" }}>S{a.semaine}/{a.annee}</td>
                    <td style={{ color: "#3a4557" }}>
                      {new Date(a.date_alerte).toLocaleDateString("fr-FR")}
                    </td>
                    <td>
                      <button className="btn-ghost" onClick={() => handleResoudre(a.id)}>
                        ✓ Traiter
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
