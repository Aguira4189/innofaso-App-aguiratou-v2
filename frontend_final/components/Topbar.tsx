export default function Topbar() {
  return (
    <header
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12
      }}
    >
      <div>
        <div style={{ fontSize: 13, color: "var(--text-muted)" }}>
          Centre de surveillance – InnoFaso
        </div>
        <div style={{ fontSize: 18, fontWeight: 600 }}>InnoFaso</div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div className="badge">
          <span className="badge-dot badge-dot--crit" />
          2 zones critiques
        </div>
        <div className="badge">
          <span className="badge-dot badge-dot--info" />
          Capteurs connectés · temps réel
        </div>
        <div
          style={{
            fontSize: 12,
            color: "var(--text-muted)",
            borderLeft: "1px solid rgba(148,163,184,0.35)",
            paddingLeft: 10
          }}
        >
          15 juin 2026 · 16:50
        </div>
      </div>
    </header>
  );
}
