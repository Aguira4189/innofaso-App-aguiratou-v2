"use client";

import React from "react";
import KpiCard from "./KpiCard";

export default function KpiStrip({ stats }: {
  stats: { zonesCritiques: number; alertesCritiques: number; capteursOffline: number; tendance: number; conformes?: number; total?: number; };
}) {
  const tauxConformite = stats.total ? Math.round((stats.conformes || 0) / stats.total * 100) : 0;

  return (
    <div style={{
      display: "flex",
      gap: 14,
      padding: "16px 28px",
      background: "#071020",
      borderBottom: "1px solid rgba(255,255,255,0.04)",
    }}>
      <KpiCard
        label="Zones critiques"
        value={stats.zonesCritiques}
        tone="danger"
       
      />
      <KpiCard
        label="Alertes actives"
        value={stats.alertesCritiques}
        tone={stats.alertesCritiques > 0 ? "warning" : "success"}
      
      />
      <KpiCard
        label="Capteurs en ligne"
        value={stats.capteursOffline === 0 ? "Tous" : `${stats.capteursOffline} off`}
        tone={stats.capteursOffline > 0 ? "warning" : "success"}
       
      />
      <KpiCard
        label="Taux de conformité"
        value={`${tauxConformite}%`}
        tone={tauxConformite >= 80 ? "success" : tauxConformite >= 60 ? "warning" : "danger"}
        delta={stats.tendance}
        
      />
    </div>
  );
}