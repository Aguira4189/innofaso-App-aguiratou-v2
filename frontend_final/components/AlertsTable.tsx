const mockAlerts = [
  {
    status: "Non conforme",
    zone: "Conditionnement",
    value: "45 UFC/cm²",
    seuil: "10 UFC/cm²",
    depassement: "450%",
    niveau: "Critique",
    responsable: "Sawadogo Marie",
    date: "15/06/2026 09:30"
  },
  {
    status: "Non conforme",
    zone: "Pesage poudres",
    value: "48 UFC/cm²",
    seuil: "10 UFC/cm²",
    depassement: "480%",
    niveau: "Critique",
    responsable: "Zongo Mariam",
    date: "15/06/2026 09:15"
  },
  {
    status: "Attention",
    zone: "PréMélange",
    value: "55 UFC/cm²",
    seuil: "50 UFC/cm²",
    depassement: "110%",
    niveau: "Surveillance",
    responsable: "Kaboré Idrissa",
    date: "15/06/2026 09:00"
  }
];

export default function AlertsTable() {
  return (
    <div className="panel">
      <div className="panel-header">
        <div>
          <div className="panel-title">Alertes actives</div>
          <div className="panel-subtitle">
            Zones en dépassement ou sous surveillance renforcée
          </div>
        </div>
        <div className="badge">
          <span className="badge-dot badge-dot--crit" />
          {mockAlerts.length} alertes ouvertes
        </div>
      </div>

      <div
        style={{
          borderRadius: 10,
          border: "1px solid rgba(148,163,184,0.25)",
          overflow: "hidden"
        }}
      >
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            fontSize: 12
          }}
        >
          <thead
            style={{
              background:
                "radial-gradient(circle at top,#020617 0,#020617 40%,#020617 100%)"
            }}
          >
            <tr>
              {[
                "Statut",
                "Zone",
                "Mesure",
                "Seuil",
                "Dépassement",
                "Niveau",
                "Responsable",
                "Date"
              ].map((h) => (
                <th
                  key={h}
                  style={{
                    textAlign: "left",
                    padding: "8px 10px",
                    color: "var(--text-muted)",
                    fontWeight: 500,
                    borderBottom: "1px solid rgba(148,163,184,0.25)"
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {mockAlerts.map((a, idx) => (
              <tr
                key={idx}
                style={{
                  borderBottom: "1px solid rgba(15,23,42,0.9)"
                }}
              >
                <td style={{ padding: "8px 10px" }}>
                  <span
                    style={{
                      padding: "3px 8px",
                      borderRadius: 999,
                      fontSize: 11,
                      border: "1px solid rgba(148,163,184,0.35)",
                      color:
                        a.status === "Non conforme"
                          ? "#ef4444"
                          : a.status === "Attention"
                          ? "#f97316"
                          : "#22c55e"
                    }}
                  >
                    {a.status}
                  </span>
                </td>
                <td style={{ padding: "8px 10px" }}>{a.zone}</td>
                <td style={{ padding: "8px 10px" }}>{a.value}</td>
                <td style={{ padding: "8px 10px" }}>{a.seuil}</td>
                <td style={{ padding: "8px 10px" }}>{a.depassement}</td>
                <td style={{ padding: "8px 10px" }}>{a.niveau}</td>
                <td style={{ padding: "8px 10px" }}>{a.responsable}</td>
                <td style={{ padding: "8px 10px" }}>{a.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
