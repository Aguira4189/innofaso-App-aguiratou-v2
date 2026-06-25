"use client";

import React from "react";
import HistoryTable from "./HistoryTable";

export default function SidePanel({
  open,
  onClose,
  point,
  zone,
  history,
}: {
  open: boolean;
  onClose: () => void;
  point: any;
  zone: any;
  history: any[];
}) {
  if (!open || !point) return null;

  const badgeColor =
    point.level === "N2"
      ? "#EF4444"
      : point.level === "NS"
      ? "#F59E0B"
      : "#10B981";

  return (
    <div
      aria-modal="true"
      role="dialog"
      style={{
        position: "fixed",
        top: 0,
        right: 0,
        width: 420,
        height: "100vh",
        background: "#0E1625",
        borderLeft: "1px solid #1A2333",
        padding: 20,
        zIndex: 9999,
        boxShadow: "-4px 0 12px rgba(0,0,0,0.4)",
        animation: "slideIn 0.25s ease",
        overflowY: "auto",
      }}
    >
      {/* HEADER */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 16,
        }}
      >
        <div style={{ fontSize: 18, fontWeight: 700, color: "#fff" }}>
          {zone?.name || point.zone}
        </div>

        <button
          onClick={onClose}
          style={{
            background: "transparent",
            border: "none",
            color: "#BFC6D1",
            fontSize: 22,
            cursor: "pointer",
          }}
        >
          ×
        </button>
      </div>

      {/* POINT INFO */}
      <div
        style={{
          background: "#0B1220",
          padding: 16,
          borderRadius: 10,
          border: "1px solid #1F2A3A",
          marginBottom: 20,
        }}
      >
        <div style={{ fontSize: 14, color: "#BFC6D1", marginBottom: 6 }}>
          Point de prélèvement
        </div>

        <div style={{ fontSize: 16, fontWeight: 600 }}>{point.point}</div>

        <div
          style={{
            marginTop: 12,
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <span
            style={{
              padding: "4px 8px",
              borderRadius: 6,
              background: badgeColor,
              color: "#fff",
              fontWeight: 600,
              fontSize: 12,
            }}
          >
            {point.level}
          </span>

          <span style={{ color: "#BFC6D1", fontSize: 13 }}>
            {point.value} UFC/cm²
          </span>
        </div>

        <div style={{ marginTop: 10, color: "#9CA3AF", fontSize: 13 }}>
          Dernière mesure : {point.date}
        </div>
      </div>

      {/* ACTIONS */}
      <div style={{ marginBottom: 20 }}>
        <div
          style={{
            fontSize: 14,
            color: "#BFC6D1",
            marginBottom: 8,
            fontWeight: 500,
          }}
        >
          Actions rapides
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button
            style={{
              flex: 1,
              padding: "10px 0",
              background: "#3B82F6",
              color: "#fff",
              border: "none",
              borderRadius: 6,
              cursor: "pointer",
              fontSize: 14,
              fontWeight: 600,
            }}
          >
            Playbook
          </button>

          <button
            style={{
              flex: 1,
              padding: "10px 0",
              background: "#0B1220",
              color: "#BFC6D1",
              border: "1px solid #1F2A3A",
              borderRadius: 6,
              cursor: "pointer",
              fontSize: 14,
            }}
          >
            Historique
          </button>
        </div>
      </div>

      {/* HISTORIQUE */}
      <HistoryTable data={history} />

      {/* ANIMATIONS */}
      <style>{`
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0 }
          to { transform: translateX(0); opacity: 1 }
        }
      `}</style>
    </div>
  );
}
