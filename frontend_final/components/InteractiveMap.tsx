"use client";

import { useState } from "react";

type Zone = {
  id: number;
  code: string;
  name: string;
  status: string;
  area_m2: number;
  last_value_ufc: number | null;
};

export default function InteractiveMap({ zones }: { zones: Zone[] }) {
  const [selected, setSelected] = useState<Zone | null>(null);

  const getColor = (status: string) => {
    switch (status) {
      case "conforme":
        return "#22c55e";
      case "attention":
        return "#f97316";
      case "non_conforme":
        return "#ef4444";
      default:
        return "#6b7280";
    }
  };

  return (
    <div style={{ display: "flex", gap: 20 }}>
      {/* SVG */}
      <svg
        width="600"
        height="400"
        style={{
          border: "1px solid rgba(148,163,184,0.25)",
          borderRadius: 12,
          background: "#0f172a"
        }}
      >
        {zones.map((z, i) => (
          <rect
            key={z.id}
            x={20 + (i % 3) * 180}
            y={20 + Math.floor(i / 3) * 120}
            width="160"
            height="100"
            rx="10"
            fill={getColor(z.status)}
            stroke="#1f2937"
            strokeWidth="2"
            style={{ cursor: "pointer" }}
            onClick={() => setSelected(z)}
          />
        ))}

        {zones.map((z, i) => (
          <text
            key={z.id + "-label"}
            x={100 + (i % 3) * 180}
            y={70 + Math.floor(i / 3) * 120}
            textAnchor="middle"
            fill="white"
            fontSize="12"
            style={{ pointerEvents: "none" }}
          >
            {z.name}
          </text>
        ))}
      </svg>

      {/* Panneau latéral */}
      <div
        style={{
          width: 260,
          background: "#020617",
          borderRadius: 12,
          border: "1px solid rgba(148,163,184,0.25)",
          padding: 14,
          color: "white"
        }}
      >
        {!selected && (
          <div style={{ fontSize: 13, color: "#9ca3af" }}>
            Cliquez sur une zone pour afficher les détails
          </div>
        )}

        {selected && (
          <>
            <h3 style={{ margin: 0 }}>{selected.name}</h3>
            <div style={{ fontSize: 12, color: "#9ca3af" }}>
              Code : {selected.code}
            </div>

            <div style={{ marginTop: 10 }}>
              <strong>Surface :</strong> {selected.area_m2} m²
            </div>

            <div style={{ marginTop: 10 }}>
              <strong>Dernière valeur :</strong>{" "}
              {selected.last_value_ufc ?? "—"} UFC/cm²
            </div>

            <div style={{ marginTop: 10 }}>
              <strong>Statut :</strong>{" "}
              <span
                style={{
                  color:
                    selected.status === "conforme"
                      ? "#22c55e"
                      : selected.status === "attention"
                      ? "#f97316"
                      : "#ef4444"
                }}
              >
                {selected.status}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
