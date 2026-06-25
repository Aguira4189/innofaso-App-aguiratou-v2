"use client";

import React from "react";
import { Line, Doughnut } from "react-chartjs-2";
import { EvolutionPoint, StatusDistribution } from "../app/lib/types";

export default function TrendSuite({ evolution, distribution }: {
  evolution: EvolutionPoint[];
  distribution: StatusDistribution;
}) {
  const labels = evolution.map(e => `S${e.semaine}`);
  const sc = evolution.map(e => e.sc ?? 0);
  const ns = evolution.map(e => e.ns ?? 0);
  const n2 = evolution.map(e => e.n2 ?? 0);
  const total = (distribution.SC || 0) + (distribution.NS || 0) + (distribution.N2 || 0);

  const lineData = {
    labels,
    datasets: [
      { label: "Conforme (SC)", data: sc, borderColor: "#10B981", backgroundColor: "rgba(16,185,129,0.08)", fill: true, tension: 0.4, pointRadius: 4, pointBackgroundColor: "#10B981", borderWidth: 2 },
      { label: "Attention (NS)", data: ns, borderColor: "#F59E0B", backgroundColor: "rgba(245,158,11,0.08)", fill: true, tension: 0.4, pointRadius: 4, pointBackgroundColor: "#F59E0B", borderWidth: 2 },
      { label: "Non-conf. (N2)", data: n2, borderColor: "#EF4444", backgroundColor: "rgba(239,68,68,0.08)", fill: true, tension: 0.4, pointRadius: 4, pointBackgroundColor: "#EF4444", borderWidth: 2 },
    ],
  };

  const lineOptions: any = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: { labels: { color: "#9CA3AF", font: { size: 12 }, boxWidth: 12, padding: 20 } },
      tooltip: { backgroundColor: "#0C1524", borderColor: "#1F2937", borderWidth: 1, titleColor: "#fff", bodyColor: "#9CA3AF" },
    },
    scales: {
      x: { ticks: { color: "#4B5563", font: { size: 11 } }, grid: { color: "rgba(255,255,255,0.04)" } },
      y: { ticks: { color: "#4B5563", font: { size: 11 } }, grid: { color: "rgba(255,255,255,0.04)" }, beginAtZero: true },
    },
  };

  const donutData = {
    labels: ["Conforme", "Attention", "Non-conforme"],
    datasets: [{
      data: [distribution.SC || 0, distribution.NS || 0, distribution.N2 || 0],
      backgroundColor: ["rgba(16,185,129,0.85)", "rgba(245,158,11,0.85)", "rgba(239,68,68,0.85)"],
      borderColor: ["#10B981", "#F59E0B", "#EF4444"],
      borderWidth: 2,
      hoverOffset: 6,
    }],
  };

  const donutOptions: any = {
    responsive: true,
    cutout: "72%",
    plugins: {
      legend: { display: false },
      tooltip: { backgroundColor: "#0C1524", borderColor: "#1F2937", borderWidth: 1, titleColor: "#fff", bodyColor: "#9CA3AF" },
    },
  };

  const heatColors = (val: number) =>
    val === 0 ? "#10B981" : val === 1 ? "#F59E0B" : "#EF4444";

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 16 }}>

      {/* GRAPHIQUE EVOLUTION */}
      <div style={{
        background: "#0C1524",
        borderRadius: 12,
        padding: "20px 24px",
        border: "1px solid rgba(255,255,255,0.06)",
      }}>
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#fff" }}>Évolution microbiologique</div>
          <div style={{ fontSize: 12, color: "#4B5563", marginTop: 2 }}>Résultats SC / NS / N2 par semaine</div>
        </div>
        <Line data={lineData} options={lineOptions} />

        {/* Mini heatmap */}
        <div style={{ marginTop: 20 }}>
          <div style={{ fontSize: 12, color: "#4B5563", marginBottom: 8, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em" }}>
            Heatmap hebdomadaire
          </div>
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.max(evolution.length, 1)}, 1fr)`, gap: 4 }}>
            {evolution.map((e, i) => {
              const val = (e.n2 ?? 0) + (e.ns ?? 0);
              return (
                <div key={i} title={`S${e.semaine} — ${val} anomalie(s)`} style={{
                  height: 20,
                  borderRadius: 4,
                  background: heatColors(val),
                  opacity: 0.75,
                  cursor: "default",
                  transition: "opacity 0.15s",
                }}
                onMouseEnter={e => (e.currentTarget as HTMLDivElement).style.opacity = "1"}
                onMouseLeave={e => (e.currentTarget as HTMLDivElement).style.opacity = "0.75"} />
              );
            })}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
            {evolution.map((e, i) => (
              <div key={i} style={{ fontSize: 10, color: "#374151", textAlign: "center" }}>S{e.semaine}</div>
            ))}
          </div>
        </div>
      </div>

      {/* DONUT + STATS */}
      <div style={{
        background: "#0C1524",
        borderRadius: 12,
        padding: "20px 24px",
        border: "1px solid rgba(255,255,255,0.06)",
        display: "flex",
        flexDirection: "column",
        gap: 20,
      }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#fff" }}>Répartition actuelle</div>
          <div style={{ fontSize: 12, color: "#4B5563", marginTop: 2 }}>{total} points analysés</div>
        </div>

        {/* Donut */}
        <div style={{ position: "relative", maxWidth: 180, margin: "0 auto" }}>
          <Doughnut data={donutData} options={donutOptions} />
          <div style={{
            position: "absolute", inset: 0,
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
          }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: "#fff" }}>
              {total > 0 ? Math.round((distribution.SC || 0) / total * 100) : 0}%
            </div>
            <div style={{ fontSize: 10, color: "#4B5563", textTransform: "uppercase", letterSpacing: "0.1em" }}>conforme</div>
          </div>
        </div>

        {/* Légende */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {[
            { label: "Conforme",      value: distribution.SC || 0, color: "#10B981" },
            { label: "Attention",     value: distribution.NS || 0, color: "#F59E0B" },
            { label: "Non-conforme",  value: distribution.N2 || 0, color: "#EF4444" },
          ].map(d => (
            <div key={d.label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 10, height: 10, borderRadius: 3, background: d.color }} />
                <span style={{ fontSize: 13, color: "#9CA3AF" }}>{d.label}</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 80, height: 4, borderRadius: 4, background: "#1A2333", overflow: "hidden" }}>
                  <div style={{ width: `${total > 0 ? (d.value / total) * 100 : 0}%`, height: "100%", background: d.color, borderRadius: 4 }} />
                </div>
                <span style={{ fontSize: 13, fontWeight: 700, color: "#fff", minWidth: 20, textAlign: "right" }}>{d.value}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}