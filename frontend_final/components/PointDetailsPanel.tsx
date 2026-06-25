"use client";

import React, { useEffect, useState } from "react";
import { apiGet } from "../app/lib/api";
import type { SamplingPoint, Zone } from "../app/data/factoryData";

interface Props {
  point: SamplingPoint | null;
  zone: Zone | null;
}

type Tab = "infos" | "historique" | "alertes";

export default function PointDetailsPanel({ point, zone }: Props) {
  const [data, setData]   = useState<any>(null);
  const [tab, setTab]     = useState<Tab>("infos");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!point) { setData(null); return; }
    setLoading(true);
    apiGet(`/points/${point.id}`)
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [point]);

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

  if (!point || !zone) {
    return (
      <div style={s}>
        <div style={{ color: "#3a4557", textAlign: "center", padding: "20px 0" }}>
          Cliquer sur un point de prélèvement
        </div>
      </div>
    );
  }

  const res = data?.dernier_resultat;
  const resColor = res === "N2" ? "#e24b4a" : res === "NS" ? "#f59e0b" : res === "SC" ? "#22c55e" : "#3a4557";
  const historique = data?.historique ?? [];
  const alertes    = data?.alertes ?? [];

  return (
    <div style={s}>
      {/* Header */}
      <div>
        <div style={{ fontSize: 14, fontWeight: 600, color: "#f0f4ff" }}>
          Point {point.label}
        </div>
        <div style={{ color: "#3a4557", marginTop: 2 }}>{zone.name}</div>
        {res && (
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6 }}>
            <span style={{
              fontSize: 11, fontWeight: 700, padding: "2px 7px", borderRadius: 3,
              background: `${resColor}18`, color: resColor, border: `0.5px solid ${resColor}30`,
            }}>{res}</span>
            {data?.derniere_valeur !== null && data?.derniere_valeur !== undefined && (
              <span style={{ fontSize: 11, color: "#6b7a90" }}>
                {data.derniere_valeur} UFC · S{data.derniere_semaine}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 4 }}>
        {(["infos","historique","alertes"] as Tab[]).map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            flex: 1, padding: "5px 0", borderRadius: 5, fontSize: 11,
            background: tab === t ? "rgba(255,255,255,0.08)" : "transparent",
            border: "0.5px solid rgba(255,255,255,0.08)",
            color: tab === t ? "#f0f4ff" : "#3a4557",
            cursor: "pointer", fontFamily: "Inter, sans-serif",
            textTransform: "capitalize",
          }}>
            {t === "infos" ? "Infos" : t === "historique" ? "Historique" : `Alertes${alertes.length ? ` (${alertes.length})` : ""}`}
          </button>
        ))}
      </div>

      <hr style={{ borderColor: "rgba(255,255,255,0.06)", margin: 0 }} />

      {loading && <div style={{ color: "#3a4557" }}>Chargement…</div>}

      {/* Infos */}
      {tab === "infos" && !loading && (
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <Row label="Description" value={point.description} />
          <Row label="Type" value={`Environnement ${point.pointType}`} />
          <Row label="Seuil EB" value={data?.seuil_eb ? `${data.seuil_eb} UFC/cm²` : "—"} />
          <Row label="Zone" value={data?.zone_nom ?? zone.name} />
          <Row label="Salle" value={data?.salle ?? "—"} />
          {data?.salmo_resultat && (
            <Row label="Salmonelles" value={data.salmo_detected ? "⚠ DÉTECTÉE" : "Non détectée"} />
          )}
        </div>
      )}

      {/* Historique */}
      {tab === "historique" && !loading && (
        <div>
          {historique.length === 0
            ? <div style={{ color: "#3a4557" }}>Aucune mesure disponible.</div>
            : historique.slice(0, 12).map((h: any, i: number) => {
                const c = h.resultat === "N2" ? "#e24b4a" : h.resultat === "NS" ? "#f59e0b" : "#22c55e";
                return (
                  <div key={i} style={{
                    display: "flex", alignItems: "center", gap: 6,
                    padding: "5px 0", borderBottom: "0.5px solid rgba(255,255,255,0.04)",
                  }}>
                    <span style={{ width: 7, height: 7, borderRadius: "50%", background: c, flexShrink: 0 }} />
                    <span style={{ flex: 1 }}>S{h.semaine}/{h.annee}</span>
                    <span style={{ color: c, fontWeight: 600 }}>{h.resultat}</span>
                    {h.valeur_ufc !== null && (
                      <span style={{ color: "#3a4557" }}>{h.valeur_ufc} UFC</span>
                    )}
                  </div>
                );
              })
          }
        </div>
      )}

      {/* Alertes */}
      {tab === "alertes" && !loading && (
        <div>
          {alertes.length === 0
            ? <div style={{ color: "#3a4557" }}>Aucune alerte pour ce point.</div>
            : alertes.map((a: any, i: number) => (
                <div key={i} style={{
                  padding: "6px 8px", borderRadius: 5, marginBottom: 4, fontSize: 11,
                  background: a.niveau === "critique" ? "rgba(226,75,74,0.1)" : "rgba(245,158,11,0.08)",
                  color: a.niveau === "critique" ? "#fc8585" : "#fbbf24",
                  border: `0.5px solid ${a.niveau === "critique" ? "rgba(226,75,74,0.2)" : "rgba(245,158,11,0.15)"}`,
                }}>
                  <div style={{ fontWeight: 600, marginBottom: 2 }}>{a.niveau.toUpperCase()}</div>
                  <div>{a.message}</div>
                  <div style={{ opacity: 0.6, marginTop: 2 }}>S{a.semaine}/{a.annee}</div>
                </div>
              ))
          }
        </div>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
      <span style={{ color: "#3a4557", flexShrink: 0 }}>{label}</span>
      <span style={{ color: "#c8d4e0", textAlign: "right" }}>{value}</span>
    </div>
  );
}
