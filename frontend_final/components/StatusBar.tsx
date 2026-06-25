"use client";
import { useEffect, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4001";

export default function StatusBar() {
  const [d, setD] = useState<any>(null);

  useEffect(() => {
    fetch(`${API}/api/dashboard`)
      .then(r => r.json())
      .then(setD)
      .catch(() => {});
  }, []);

  const hasData   = d?.stats?.total > 0;
  const n2        = d?.stats?.nonConformes ?? 0;
  const alertes   = (d?.stats?.nonConformes ?? 0) + (d?.stats?.attention ?? 0);
  const nbPoints  = d?.stats?.total ?? 0;
  const ish       = hasData ? d?.sanitaryIndex : null;
  const ishColor  = ish === null ? "#3a4557"
                  : ish >= 80   ? "#22c55e"
                  : ish >= 60   ? "#f59e0b"
                  :               "#e24b4a";
  const conf      = hasData && d?.stats?.total > 0
    ? Math.round((d.stats.conformes / d.stats.total) * 100)
    : null;

  return (
    <div style={{
      background: "#080c12",
      borderBottom: "0.5px solid rgba(255,255,255,.05)",
      display: "flex",
      alignItems: "center",
      gap: 6,
      padding: "6px 24px",
    }}>
      {/* Zones critiques */}
      <Chip
        color="#e24b4a"
        label={`${n2} zone(s) critique(s)`}
      />

      {/* Points de prélèvement — donnée réelle */}
      <Chip
        color="#1a6bff"
        label={nbPoints > 0 ? `${nbPoints} points analysés` : "Aucune mesure"}
      />

      {/* Temps réel */}
      <Chip color="#22c55e" label="Temps réel" blink />

      {/* Alertes */}
      <Chip
        color="#f59e0b"
        label={`${alertes} alerte(s) active(s)`}
      />

      {/* Droite : ISH + conformité + heure */}
      <div style={{
        marginLeft: "auto",
        display: "flex",
        gap: 16,
        fontSize: 11,
        color: "#3a4557",
        alignItems: "center",
      }}>
        {/* ISH — affiché seulement si données disponibles */}
        {ish !== null ? (
          <span>
            ISH :&nbsp;
            <strong style={{ color: ishColor }}>{ish}/100</strong>
          </span>
        ) : (
          <span style={{ color: "#2d3a50" }}>ISH : —</span>
        )}

        {/* Conformité — affichée seulement si données */}
        {conf !== null ? (
          <span>
            Conformité :&nbsp;
            <strong style={{ color: "#c8d4e0" }}>{conf}%</strong>
          </span>
        ) : (
          <span style={{ color: "#2d3a50" }}>Conformité : —</span>
        )}

        {/* Heure */}
        <Clock />
      </div>
    </div>
  );
}

function Chip({
  color,
  label,
  blink,
}: {
  color: string;
  label: string;
  blink?: boolean;
}) {
  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      gap: 5,
      color: "#6b7a90",
      fontSize: 11,
      padding: "3px 8px",
      borderRadius: 20,
      border: "0.5px solid rgba(255,255,255,.06)",
    }}>
      <span style={{
        width: 6,
        height: 6,
        borderRadius: "50%",
        background: color,
        display: "inline-block",
        animation: blink ? "blink 2s infinite" : "none",
      }} />
      {label}
    </div>
  );
}

function Clock() {
  const [time, setTime] = useState("");

  useEffect(() => {
    const fmt = () =>
      new Date().toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
      });
    setTime(fmt());
    const id = setInterval(() => setTime(fmt()), 30000);
    return () => clearInterval(id);
  }, []);

  return <span style={{ color: "#2d3a50" }}>{time}</span>;
}