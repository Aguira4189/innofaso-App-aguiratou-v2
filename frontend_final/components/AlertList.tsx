"use client";

import React, { useState, useMemo } from "react";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";

interface AlertItem {
  id: number | string;
  zone: string;
  point: string;
  value: string;
  level: "SC" | "NS" | "N2";
  date: string;
  pointId?: string | number;
}

const LEVEL_CONFIG = {
  N2: { label: "Critique",  color: "#EF4444", bg: "rgba(239,68,68,0.1)",   icon: "🔴" },
  NS: { label: "Attention", color: "#F59E0B", bg: "rgba(245,158,11,0.1)",  icon: "🟡" },
  SC: { label: "Conforme",  color: "#10B981", bg: "rgba(16,185,129,0.1)",  icon: "🟢" },
};

export default function AlertList({ alerts, onPlaybook, onSelect }: {
  alerts: AlertItem[];
  onPlaybook: (a: AlertItem) => void;
  onSelect?: (a: AlertItem) => void;
}) {
  const [filter, setFilter] = useState<"ALL" | "CRIT" | "ATT">("ALL");
  const [acknowledged, setAcknowledged] = useState<string[]>([]);

  const sorted = useMemo(() => {
    const order: Record<string, number> = { N2: 3, NS: 2, SC: 1 };
    return [...alerts].sort((a, b) => order[b.level] - order[a.level]);
  }, [alerts]);

  const filtered = useMemo(() => {
    if (filter === "CRIT") return sorted.filter(a => a.level === "N2");
    if (filter === "ATT")  return sorted.filter(a => a.level === "NS");
    return sorted;
  }, [sorted, filter]);

  const handleAck = (id: string | number) => {
    setAcknowledged(p => [...p, String(id)]);
    setTimeout(() => setAcknowledged(p => p.filter(x => x !== String(id))), 3000);
  };

  const critCount = sorted.filter(a => a.level === "N2").length;
  const attCount  = sorted.filter(a => a.level === "NS").length;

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
        padding: "16px 20px 12px",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#fff" }}>Alertes actives</div>
          <div style={{ fontSize: 12, color: "#4B5563", marginTop: 2 }}>
            {critCount > 0 && <span style={{ color: "#EF4444", marginRight: 8 }}>● {critCount} critique{critCount > 1 ? "s" : ""}</span>}
            {attCount > 0  && <span style={{ color: "#F59E0B" }}>● {attCount} attention</span>}
            {critCount === 0 && attCount === 0 && <span style={{ color: "#10B981" }}>● Tout est conforme</span>}
          </div>
        </div>

        {/* Filtres */}
        <div style={{ display: "flex", gap: 4 }}>
          {[{ k: "ALL", l: "Toutes" }, { k: "CRIT", l: "Crit." }, { k: "ATT", l: "Att." }].map(f => (
            <button key={f.k} onClick={() => setFilter(f.k as any)} style={{
              padding: "5px 10px",
              borderRadius: 6,
              border: "1px solid",
              borderColor: filter === f.k ? "#3B82F6" : "rgba(255,255,255,0.08)",
              background: filter === f.k ? "rgba(59,130,246,0.15)" : "transparent",
              color: filter === f.k ? "#60A5FA" : "#6B7280",
              cursor: "pointer",
              fontSize: 12,
              fontWeight: 600,
              transition: "all 0.15s ease",
            }}>{f.l}</button>
          ))}
        </div>
      </div>

      {/* Liste */}
      <div style={{ flex: 1, overflowY: "auto", padding: "8px 0" }}>
        {filtered.length === 0 && (
          <div style={{ padding: "32px 20px", textAlign: "center", color: "#374151" }}>
            <div style={{ fontSize: 24, marginBottom: 8 }}>✓</div>
            <div style={{ fontSize: 13 }}>Aucune alerte pour ce filtre</div>
          </div>
        )}

        {filtered.map(a => {
          const cfg = LEVEL_CONFIG[a.level] || LEVEL_CONFIG.SC;
          const isAck = acknowledged.includes(String(a.id));
          const relative = formatDistanceToNow(new Date(a.date), { addSuffix: true, locale: fr });

          return (
            <div key={a.id} onClick={() => onSelect?.(a)} style={{
              padding: "14px 20px",
              borderBottom: "1px solid rgba(255,255,255,0.04)",
              opacity: isAck ? 0.4 : 1,
              transition: "opacity 0.3s, background 0.15s",
              cursor: "pointer",
            }}
            onMouseEnter={e => (e.currentTarget as HTMLDivElement).style.background = "rgba(255,255,255,0.02)"}
            onMouseLeave={e => (e.currentTarget as HTMLDivElement).style.background = "transparent"}>

              <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                {/* Badge niveau */}
                <div style={{
                  marginTop: 2,
                  padding: "3px 8px",
                  borderRadius: 20,
                  background: cfg.bg,
                  border: `1px solid ${cfg.color}44`,
                  color: cfg.color,
                  fontSize: 11,
                  fontWeight: 700,
                  whiteSpace: "nowrap",
                  letterSpacing: "0.05em",
                }}>
                  {a.level}
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#E5E7EB", marginBottom: 3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {a.point}
                  </div>
                  <div style={{ fontSize: 12, color: "#4B5563" }}>
                    {a.zone} · {relative}
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: "flex", gap: 6, alignItems: "center", flexShrink: 0 }}>
                  <button onClick={e => { e.stopPropagation(); onPlaybook(a); }} style={{
                    background: "rgba(59,130,246,0.15)",
                    color: "#60A5FA",
                    padding: "5px 10px",
                    borderRadius: 6,
                    border: "1px solid rgba(59,130,246,0.3)",
                    cursor: "pointer",
                    fontSize: 12,
                    fontWeight: 600,
                  }}>
                    Playbook
                  </button>
                  <button onClick={e => { e.stopPropagation(); handleAck(a.id); }} style={{
                    background: isAck ? "rgba(16,185,129,0.1)" : "rgba(255,255,255,0.04)",
                    color: isAck ? "#10B981" : "#6B7280",
                    padding: "5px 10px",
                    borderRadius: 6,
                    border: `1px solid ${isAck ? "rgba(16,185,129,0.3)" : "rgba(255,255,255,0.08)"}`,
                    cursor: "pointer",
                    fontSize: 12,
                    fontWeight: 600,
                  }}>
                    {isAck ? "✓ OK" : "Ack"}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}