export default function ZoneMapPlaceholder() {
  return (
    <div
      style={{
        borderRadius: 14,
        border: "1px solid rgba(148,163,184,0.25)",
        background:
          "radial-gradient(circle at top,#020617 0,#020617 40%,#020617 100%)",
        padding: 14,
        minHeight: 320,
        display: "grid",
        gridTemplateColumns: "2fr 1fr",
        gap: 14
      }}
    >
      <div
        style={{
          borderRadius: 12,
          border: "1px solid rgba(148,163,184,0.25)",
          background:
            "radial-gradient(circle at top left,#020617 0,#020617 40%,#020617 100%)",
          position: "relative",
          overflow: "hidden"
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: 0.08,
            backgroundImage:
              "linear-gradient(90deg,#1f2937 1px,transparent 1px),linear-gradient(#1f2937 1px,transparent 1px)",
            backgroundSize: "26px 26px"
          }}
        />
        <div style={{ position: "relative", padding: 12 }}>
          <div
            style={{
              fontSize: 12,
              color: "var(--text-muted)",
              marginBottom: 6
            }}
          >
            Cartographie usine – Vue simplifiée
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3,minmax(0,1fr))",
              gap: 8,
              marginTop: 6
            }}
          >
            {["Stockage PF", "Conditionnement", "Mélange", "PréMélange", "MP", "Vestiaires"].map(
              (z) => (
                <div
                  key={z}
                  style={{
                    borderRadius: 10,
                    border: "1px solid rgba(148,163,184,0.35)",
                    padding: 8,
                    fontSize: 11
                  }}
                >
                  <div style={{ marginBottom: 4 }}>{z}</div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      fontSize: 11,
                      color: "var(--text-muted)"
                    }}
                  >
                    <span>UFC/cm²</span>
                    <span>—</span>
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      </div>

      <div
        style={{
          borderRadius: 12,
          border: "1px solid rgba(148,163,184,0.25)",
          padding: 12,
          display: "flex",
          flexDirection: "column",
          gap: 8
        }}
      >
        <div
          style={{
            fontSize: 13,
            fontWeight: 600
          }}
        >
          Zones à risque
        </div>
        <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
          Synthèse des zones critiques et sous surveillance renforcée.
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 8,
            marginTop: 4
          }}
        >
          <ZoneRiskItem
            label="Conditionnement"
            value="45 UFC/cm²"
            status="Non conforme"
            tone="danger"
          />
          <ZoneRiskItem
            label="Pesage poudres"
            value="48 UFC/cm²"
            status="Non conforme"
            tone="danger"
          />
          <ZoneRiskItem
            label="PréMélange"
            value="55 UFC/cm²"
            status="Attention"
            tone="warning"
          />
        </div>
      </div>
    </div>
  );
}

function ZoneRiskItem({
  label,
  value,
  status,
  tone
}: {
  label: string;
  value: string;
  status: string;
  tone: "danger" | "warning" | "success";
}) {
  const color =
    tone === "danger"
      ? "#ef4444"
      : tone === "warning"
      ? "#f97316"
      : "#22c55e";

  return (
    <div
      style={{
        borderRadius: 10,
        border: "1px solid rgba(148,163,184,0.35)",
        padding: 8,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        fontSize: 12
      }}
    >
      <div>
        <div>{label}</div>
        <div style={{ color: "var(--text-muted)", fontSize: 11 }}>{status}</div>
      </div>
      <div style={{ textAlign: "right" }}>
        <div style={{ color }}>{value}</div>
        <div
          style={{
            fontSize: 10,
            color: "var(--text-muted)"
          }}
        >
          Seuil dépassé
        </div>
      </div>
    </div>
  );
}
