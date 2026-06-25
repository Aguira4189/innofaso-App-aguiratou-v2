"use client";

import { useEffect, useState } from "react";
import { apiGet } from "../app/lib/api";
import type { Zone } from "../app/data/factoryData";

interface Props {
  zone: Zone | null;
}

export default function ZoneDetailsPanel({ zone }: Props) {
  const [points, setPoints]   = useState<any[]>([]);
  const [alertes, setAlertes] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!zone) { setPoints([]); setAlertes([]); return; }
    setLoading(true);

    Promise.all([
      apiGet<any[]>(`/points`),
      apiGet<any[]>(`/alertes`),
    ]).then(([allPoints, allAlertes]) => {
      const zonePoints = allPoints.filter((p: any) => p.zone_id === zone.id);
      const zoneCodes  = new Set(zonePoints.map((p: any) => p.code));
      const zoneAlertes = allAlertes.filter((a: any) => zoneCodes.has(a.point_code));
      setPoints(zonePoints);
      setAlertes(zoneAlertes);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [zone]);

  const s: React.CSSProperties = {
    width: 260, minWidth: 220,
    background: "#0b0f17",
    borderRadius: 10,
    border: "0.5px solid rgba(255,255,255,0.08)",
    padding: 14,
    color: "#c8d4e0",
    fontSize: 12,
    display: "flex", flexDirection: "column", gap: 10,
    overflowY: "auto",
  };

  if (!zone) {
    return (
      <div style={s}>
        <div style={{ color: "#3a4557", textAlign: "center", padding: "20px 0" }}>
          Sélectionner une zone sur la carte
        </div>
      </div>
    );
  }

  const nb_n2 = points.filter(p => p.dernier_resultat === "N2").length;
  const nb_ns = points.filter(p => p.dernier_resultat === "NS").length;
  const nb_sc = points.filter(p => p.dernier_resultat === "SC").length;

  return (
    <div style={s}>
      <div>
        <div style={{ fontSize: 14, fontWeight: 600, color: "#f0f4ff" }}>{zone.name}</div>
        {zone.area && <div style={{ color: "#3a4557", marginTop: 2 }}>Surface : {zone.area}</div>}
      </div>

      {/* Résumé statuts */}
      <div style={{ display: "flex", gap: 6 }}>
        <Chip label={`${nb_sc} SC`}  color="#22c55e" />
        <Chip label={`${nb_ns} NS`}  color="#f59e0b" />
        <Chip label={`${nb_n2} N2`}  color="#e24b4a" />
      </div>

      <hr style={{ borderColor: "rgba(255,255,255,0.06)", margin: 0 }} />

      {/* Points de la zone */}
      <div>
        <div style={{ fontSize: 11, fontWeight: 600, color: "#3a4557",
          textTransform: "uppercase", letterSpacing: ".07em", marginBottom: 6 }}>
          Points ({points.length})
        </div>
        {loading && <div style={{ color: "#3a4557" }}>Chargement…</div>}
        {points.map((p: any) => (
          <div key={p.code} style={{
            display: "flex", alignItems: "center", gap: 6,
            padding: "5px 0", borderBottom: "0.5px solid rgba(255,255,255,0.04)",
          }}>
            <span style={{
              width: 7, height: 7, borderRadius: "50%", flexShrink: 0,
              background: p.dernier_resultat === "N2" ? "#e24b4a"
                : p.dernier_resultat === "NS" ? "#f59e0b"
                : p.dernier_resultat === "SC" ? "#22c55e" : "#3a4557",
            }} />
            <span style={{ flex: 1, color: "#c8d4e0", fontSize: 11, lineHeight: 1.3 }}>{p.nom}</span>
            <span style={{ color: "#3a4557", fontSize: 10 }}>{p.code}</span>
          </div>
        ))}
        {!loading && points.length === 0 && (
          <div style={{ color: "#3a4557" }}>Aucun point dans cette zone.</div>
        )}
      </div>

      {/* Alertes */}
      {alertes.length > 0 && (
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, color: "#3a4557",
            textTransform: "uppercase", letterSpacing: ".07em", marginBottom: 6 }}>
            Alertes ({alertes.length})
          </div>
          {alertes.map((a: any) => (
            <div key={a.id} style={{
              padding: "5px 8px", borderRadius: 5, marginBottom: 4,
              background: a.niveau === "critique"
                ? "rgba(226,75,74,0.1)" : "rgba(245,158,11,0.08)",
              border: `0.5px solid ${a.niveau === "critique"
                ? "rgba(226,75,74,0.2)" : "rgba(245,158,11,0.15)"}`,
              fontSize: 11,
              color: a.niveau === "critique" ? "#fc8585" : "#fbbf24",
            }}>
              {a.message}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Chip({ label, color }: { label: string; color: string }) {
  return (
    <span style={{
      fontSize: 10, fontWeight: 700, padding: "2px 6px",
      borderRadius: 3,
      background: `${color}18`,
      color,
      border: `0.5px solid ${color}30`,
    }}>{label}</span>
  );
}
