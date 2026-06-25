"use client";

import React, { useState } from "react";

// Zones simplifiées de l'usine (positions en % du SVG 100x35)
const ZONES_MINI = [
  { id: "stockage_pf",       name: "Stockage PF",       x: 0,    y: 4,  w: 22,  h: 73, category: "grey" },
  { id: "conditionnement",   name: "Conditionnement",   x: 22.3, y: 10, w: 20.7,h: 67, category: "white" },
  { id: "melange",           name: "Mélange",           x: 43,   y: 16, w: 13,  h: 51, category: "white" },
  { id: "premix",            name: "Premix",            x: 56.1, y: 10, w: 16.2,h: 67, category: "white" },
  { id: "huile",             name: "Huile",             x: 72.3, y: 16, w: 11.5,h: 51, category: "white" },
  { id: "sas",               name: "SAS",               x: 83.8, y: 16, w: 4.8, h: 51, category: "vestiaire" },
  { id: "mat_premieres",     name: "Mat. Premières",    x: 88.6, y: 4,  w: 11.4,h: 73, category: "grey" },
  { id: "vestiaire",         name: "Vestiaire",         x: 22.3, y: 77.6,w:77.5,h:22.4,category: "vestiaire" },
];

// Mapping status → couleurs dark theme
const STATUS_COLORS: Record<string, { fill: string; stroke: string; label: string }> = {
  non_conforme: { fill: "rgba(239,68,68,0.18)",   stroke: "#EF4444", label: "Non-conforme" },
  attention:    { fill: "rgba(245,158,11,0.18)",  stroke: "#F59E0B", label: "Attention" },
  conforme:     { fill: "rgba(16,185,129,0.15)",  stroke: "#10B981", label: "Conforme" },
  sans_donnees: { fill: "rgba(75,85,99,0.15)",    stroke: "#374151", label: "Sans données" },
};

// Points de prélèvement critiques connus
const POINTS_MINI = [
  { id: "1.2.1", x: 45.5, y: 22, zoneId: "melange" },
  { id: "1.2.2", x: 52,   y: 22, zoneId: "melange" },
  { id: "1.3.1", x: 45.5, y: 33, zoneId: "melange" },
  { id: "1.5.1", x: 26.5, y: 17, zoneId: "conditionnement" },
  { id: "1.5.4", x: 26.5, y: 38, zoneId: "conditionnement" },
  { id: "2.2.1", x: 60,   y: 25, zoneId: "premix" },
];

interface Props {
  topNonConformes?: { code: string; zone: string; resultat: string }[];
  statusDistribution?: { SC: number; NS: number; N2: number };
}

export default function DashboardMiniMap({ topNonConformes = [], statusDistribution }: Props) {
  const [hovered, setHovered] = useState<string | null>(null);

  // Détermine le statut de chaque zone à partir des non-conformes
  const zoneStatus: Record<string, string> = {};
  ZONES_MINI.forEach(z => { zoneStatus[z.id] = "conforme"; });

  topNonConformes.forEach(nc => {
    const zone = nc.zone?.toLowerCase() || "";
    if (zone.includes("mélange") || zone.includes("melange")) {
      zoneStatus["melange"] = nc.resultat === "N2" ? "non_conforme" : "attention";
    } else if (zone.includes("conditionnement")) {
      zoneStatus["conditionnement"] = nc.resultat === "N2" ? "non_conforme" : "attention";
    } else if (zone.includes("premix")) {
      zoneStatus["premix"] = nc.resultat === "N2" ? "non_conforme" : "attention";
    }
  });

  // Statut des points
  const pointStatus: Record<string, string> = {};
  topNonConformes.forEach(nc => {
    const p = POINTS_MINI.find(p => p.id === nc.code);
    if (p) pointStatus[nc.code] = nc.resultat;
  });

  const VW = 1515;
  const VH = 490;
  const px = (p: number) => (p / 100) * VW;
  const py = (p: number) => (p / 100) * VH;

  const POINT_COLORS: Record<string, string> = {
    SC: "#10B981", NS: "#F59E0B", N2: "#EF4444", NONE: "#4B5563",
  };

  return (
    <div style={{
      background: "#0C1524",
      borderRadius: 12,
      border: "1px solid rgba(255,255,255,0.06)",
      overflow: "hidden",
      height: "100%",
      display: "flex",
      flexDirection: "column",
    }}>
      {/* Header */}
      <div style={{
        padding: "14px 20px 10px",
        borderBottom: "1px solid rgba(255,255,255,0.05)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#fff" }}>Plan de l'usine</div>
          <div style={{ fontSize: 12, color: "#4B5563" }}>Statut microbiologique par zone</div>
        </div>
        {/* Légende */}
        <div style={{ display: "flex", gap: 12 }}>
          {[
            { color: "#EF4444", label: "N2" },
            { color: "#F59E0B", label: "NS" },
            { color: "#10B981", label: "SC" },
          ].map(l => (
            <div key={l.label} style={{ display: "flex", alignItems: "center", gap: 5 }}>
              <div style={{ width: 8, height: 8, borderRadius: 2, background: l.color }} />
              <span style={{ fontSize: 11, color: "#6B7280", fontWeight: 600 }}>{l.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* SVG Map */}
      <div style={{ flex: 1, padding: "12px 16px 8px" }}>
        <svg
          viewBox={`0 0 ${VW} ${VH}`}
          style={{ width: "100%", height: "100%", display: "block" }}
          preserveAspectRatio="xMidYMid meet"
        >
          {/* Fond usine */}
          <rect width={VW} height={VH} fill="#0A1628" rx="8" />

          {/* Zones */}
          {ZONES_MINI.map(zone => {
            const zx = px(zone.x);
            const zy = py(zone.y);
            const zw = px(zone.w);
            const zh = py(zone.h);
            const status = zoneStatus[zone.id] ?? "sans_donnees";
            const cfg = STATUS_COLORS[status];
            const isHov = hovered === zone.id;

            return (
              <g key={zone.id}
                onMouseEnter={() => setHovered(zone.id)}
                onMouseLeave={() => setHovered(null)}
                style={{ cursor: "default" }}>
                <rect
                  x={zx} y={zy} width={zw} height={zh}
                  fill={isHov ? cfg.fill.replace("0.15", "0.28").replace("0.18", "0.3") : cfg.fill}
                  stroke={cfg.stroke}
                  strokeWidth={isHov ? 3 : 1.5}
                  rx="4"
                  style={{ transition: "all 0.15s ease" }}
                />
                {/* Nom zone */}
                <text
                  x={zx + zw / 2} y={zy + py(4)}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill={cfg.stroke}
                  style={{ pointerEvents: "none" }}
                >
                  {zone.name}
                </text>
                {/* Statut badge si anomalie */}
                {(status === "non_conforme" || status === "attention") && (
                  <g>
                    <circle cx={zx + zw - 12} cy={zy + 12} r={9} fill={cfg.stroke} opacity={0.9} />
                    <text
                      x={zx + zw - 12} y={zy + 16}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="800"
                      fill="#fff"
                      style={{ pointerEvents: "none" }}
                    >
                      {status === "non_conforme" ? "!" : "~"}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Points de prélèvement */}
          {POINTS_MINI.map(pt => {
            const ptx = px(pt.x);
            const pty = py(pt.y);
            const status = pointStatus[pt.id] ?? "NONE";
            const color = POINT_COLORS[status];

            return (
              <g key={pt.id}>
                <circle cx={ptx} cy={pty} r={8} fill={color} stroke="#0C1524" strokeWidth={2} opacity={0.9} />
                {status !== "NONE" && (
                  <text x={ptx} y={pty + 4} textAnchor="middle" fontSize="8" fontWeight="800" fill="#fff" style={{ pointerEvents: "none" }}>
                    {status}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Footer stats */}
      {statusDistribution && (
        <div style={{
          padding: "10px 20px",
          borderTop: "1px solid rgba(255,255,255,0.05)",
          display: "flex",
          gap: 20,
        }}>
          {[
            { label: "Conformes",     value: statusDistribution.SC, color: "#10B981" },
            { label: "Attention",     value: statusDistribution.NS, color: "#F59E0B" },
            { label: "Non-conformes", value: statusDistribution.N2, color: "#EF4444" },
          ].map(s => (
            <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 6, height: 6, borderRadius: "50%", background: s.color }} />
              <span style={{ fontSize: 12, color: "#6B7280" }}>{s.label} :</span>
              <span style={{ fontSize: 13, fontWeight: 700, color: s.color }}>{s.value}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}