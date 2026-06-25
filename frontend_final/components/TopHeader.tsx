"use client";

import React, { useEffect, useState } from "react";

function SanitaryRing({ value }: { value: number }) {
  const color = value >= 80 ? "#10B981" : value >= 60 ? "#F59E0B" : "#EF4444";
  const r = 36;
  const circ = 2 * Math.PI * r;
  const dash = (value / 100) * circ;

  return (
    <div style={{ position: "relative", width: 90, height: 90, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <svg width="90" height="90" style={{ position: "absolute", top: 0, left: 0, transform: "rotate(-90deg)" }}>
        <circle cx="45" cy="45" r={r} fill="none" stroke="#1A2333" strokeWidth="7" />
        <circle
          cx="45" cy="45" r={r} fill="none"
          stroke={color} strokeWidth="7"
          strokeDasharray={`${dash} ${circ}`}
          strokeLinecap="round"
          style={{ transition: "stroke-dasharray 1s ease, stroke 0.5s ease" }}
        />
      </svg>
      <div style={{ textAlign: "center", zIndex: 1 }}>
        <div style={{ fontSize: 18, fontWeight: 800, color: "#fff", lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: 9, color: "#6B7280", letterSpacing: "0.08em", textTransform: "uppercase" }}>ISH</div>
      </div>
    </div>
  );
}

export default function TopHeader({ site, sanitaryIndex }: { site: string; sanitaryIndex: number }) {
  const [now, setNow] = useState("");

  useEffect(() => {
    const fmt = () => {
      const d = new Date();
      setNow(d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) +
        " · " + d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }));
    };
    fmt();
    const t = setInterval(fmt, 60000);
    return () => clearInterval(t);
  }, []);

  const siteName = site.replace("InnoFaso – ", "");

  return (
    <header style={{
      height: 76,
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "0 28px",
      background: "linear-gradient(180deg, #0B1627 0%, #071020 100%)",
      borderBottom: "1px solid rgba(255,255,255,0.06)",
      backdropFilter: "blur(12px)",
    }}>
      {/* GAUCHE */}
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{
          width: 40, height: 40, borderRadius: 10,
          background: "linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)",
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: "0 0 20px rgba(59,130,246,0.4)",
          fontSize: 18, fontWeight: 800, color: "#fff",
        }}>I</div>
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: "#fff", letterSpacing: "-0.01em" }}>
            InnoFaso
          </div>
          <div style={{ fontSize: 12, color: "#4B5563", fontWeight: 500 }}>{siteName}</div>
        </div>
      </div>

      {/* CENTRE */}
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#10B981", boxShadow: "0 0 8px #10B981", animation: "pulse 2s infinite" }} />
          <span style={{ fontSize: 13, color: "#9CA3AF" }}>Temps réel</span>
        </div>
        <div style={{ width: 1, height: 16, background: "#1F2937" }} />
        <span style={{ fontSize: 13, color: "#6B7280" }}>{now}</span>
      </div>

      {/* DROITE */}
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 11, color: "#4B5563", textTransform: "uppercase", letterSpacing: "0.1em" }}>
            Indice Sanitaire
          </div>
          <div style={{ fontSize: 11, color: sanitaryIndex >= 80 ? "#10B981" : sanitaryIndex >= 60 ? "#F59E0B" : "#EF4444", fontWeight: 600 }}>
            {sanitaryIndex >= 80 ? "Bon" : sanitaryIndex >= 60 ? "Attention" : "Critique"}
          </div>
        </div>
        <SanitaryRing value={sanitaryIndex} />
      </div>
    </header>
  );
}