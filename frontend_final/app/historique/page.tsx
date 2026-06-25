import { apiGet } from "../lib/api";

export default async function HistoriquePage() {
  const mesures = await apiGet("/mesures");

  return (
    <>
      {/* SECTION 1 — TITRE */}
      <section>
        <h1>Historique des mesures</h1>
        <p>Consultation des résultats microbiologiques par point et par date.</p>
      </section>

      {/* SECTION 2 — FILTRES */}
      <section>
        <div
          className="card"
          style={{
            padding: 24,
            display: "flex",
            gap: 24,
            alignItems: "center",
          }}
        >
          <div>
            <label>Semaine</label>
            <select
              style={{
                background: "#1e293b",
                border: "1px solid rgba(148,163,184,0.3)",
                padding: "6px 12px",
                borderRadius: 6,
                color: "white",
              }}
            >
              <option>Toutes</option>
              <option>Semaine 23</option>
              <option>Semaine 24</option>
            </select>
          </div>

          <div>
            <label>Zone</label>
            <select
              style={{
                background: "#1e293b",
                border: "1px solid rgba(148,163,184,0.3)",
                padding: "6px 12px",
                borderRadius: 6,
                color: "white",
              }}
            >
              <option>Toutes</option>
              <option>Mélange</option>
              <option>Pesée</option>
            </select>
          </div>

          <div>
            <label>Résultat</label>
            <select
              style={{
                background: "#1e293b",
                border: "1px solid rgba(148,163,184,0.3)",
                padding: "6px 12px",
                borderRadius: 6,
                color: "white",
              }}
            >
              <option>Tous</option>
              <option>SC</option>
              <option>NS</option>
              <option>N2</option>
            </select>
          </div>
        </div>
      </section>

      {/* SECTION 3 — TABLEAU */}
      <section>
        <div className="card" style={{ padding: 24 }}>
          {mesures.length === 0 && (
            <p style={{ opacity: 0.6 }}>Aucune mesure disponible.</p>
          )}

          {mesures.length > 0 && (
            <table
              style={{
                width: "100%",
                fontSize: 14,
                borderCollapse: "collapse",
              }}
            >
              <thead>
                <tr
                  style={{
                    textAlign: "left",
                    borderBottom: "1px solid rgba(148,163,184,0.18)",
                  }}
                >
                  <th style={{ padding: "8px 0" }}>Date</th>
                  <th style={{ padding: "8px 0" }}>Zone</th>
                  <th style={{ padding: "8px 0" }}>Point</th>
                  <th style={{ padding: "8px 0" }}>Résultat</th>
                  <th style={{ padding: "8px 0" }}>Valeur</th>
                </tr>
              </thead>

              <tbody>
                {mesures.map((m: any) => (
                  <tr
                    key={m.id}
                    style={{
                      borderBottom: "1px solid rgba(148,163,184,0.12)",
                    }}
                  >
                    <td style={{ padding: "10px 0" }}>
                      {new Date(m.date).toLocaleDateString("fr-FR")}
                    </td>

                    <td style={{ padding: "10px 0" }}>{m.zone_nom}</td>

                    <td style={{ padding: "10px 0" }}>{m.point_nom}</td>

                    <td
                      style={{
                        padding: "10px 0",
                        fontWeight: 600,
                        color:
                          m.resultat === "N2"
                            ? "#ef4444"
                            : m.resultat === "NS"
                            ? "#f59e0b"
                            : "#22c55e",
                      }}
                    >
                      {m.resultat}
                    </td>

                    <td style={{ padding: "10px 0" }}>{m.valeur}</td>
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
