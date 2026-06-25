"use client";

import React from "react";

export default function KpiCard({
  label,
  value,
  delta,
  tone,
}: {
  label: string;
  value: string | number;
  delta?: number;
  tone?: "success" | "warning" | "danger";
}) {
  // Couleurs métier
  const color =
    tone === "success"
      ? "#10B981"
      : tone === "warning"
      ? "#F59E0B"
      : tone === "danger"
      ? "#EF4444"
      : "#3B82F6";

  return (
    <div
      role="status"
      aria-label={label}
      style={{
        background: "#0E1625",
        borderRadius: 10,
        padding: "14px 16px",
        border: "1px solid #1A2333",
        display: "flex",
        flexDirection: "column",
        gap: 6,
        minWidth: 160,
        transition: "background 0.2s ease, transform 0.2s ease",
        cursor: "default",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLDivElement).style.background = "#131D2E";
        (e.currentTarget as HTMLDivElement).style.transform = "translateY(-2px)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLDivElement).style.background = "#0E1625";
        (e.currentTarget as HTMLDivElement).style.transform = "translateY(0px)";
      }}
    >
      {/* Label */}
      <div
        style={{
          fontSize: 13,
          color: "#BFC6D1",
          fontWeight: 500,
          letterSpacing: "0.2px",
        }}
      >
        {label}
      </div>

      {/* Valeur principale */}
      <div
        style={{
          fontSize: 26,
          fontWeight: 700,
          color: "#FFFFFF",
          lineHeight: "28px",
        }}
      >
        {value}
      </div>

      {/* Delta (optionnel) */}
      {delta !== undefined && (
        <div
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: color,
          }}
        >
          {delta > 0 ? `+${delta}%` : `${delta}%`}
        </div>
      )}

      {/* Barre d’état */}
      <div
        style={{
          marginTop: 6,
          height: 4,
          borderRadius: 4,
          background: "#1F2A3A",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            background: color,
            opacity: 0.9,
          }}
        />
      </div>
    </div>
  );
}
