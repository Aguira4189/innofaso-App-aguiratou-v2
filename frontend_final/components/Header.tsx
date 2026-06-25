"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/dashboard",       label: "Vue d'ensemble"  },
  { href: "/suivi",           label: "Suivi & analyses" },
  { href: "/alertes",         label: "Alertes",   dot: true },
  { href: "/saisie-import",   label: "Saisie & import"  },
  { href: "/terrain",         label: "Terrain"          },
  { href: "/administration",  label: "Administration"   },
];

export default function Header() {
  const path = usePathname();
  const now = new Date().toLocaleDateString("fr-FR", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });

  return (
    <header style={{ background: "#080c12", borderBottom: "0.5px solid rgba(255,255,255,0.07)" }}>

      {/* ── Ligne 1 : brand + date ── */}
      <div style={{
        display: "flex", alignItems: "center",
        justifyContent: "space-between",
        padding: "0 24px", height: 52,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {/* Logo */}
          <div style={{
            width: 30, height: 30, background: "#1a6bff",
            borderRadius: 8, display: "flex",
            alignItems: "center", justifyContent: "center",
            fontSize: 12, fontWeight: 700, color: "#fff", letterSpacing: "-.5px",
          }}>IF</div>

          <span style={{
            fontSize: 15, fontWeight: 700,
            color: "#f0f4ff", letterSpacing: "-.4px",
          }}>InnoFaso</span>

          <div style={{ width: 1, height: 16, background: "rgba(255,255,255,.1)", margin: "0 10px" }} />

          <span style={{ fontSize: 11, color: "#3a4557" }}>
            Centre de surveillance microbiologique
          </span>
        </div>

        <span style={{ fontSize: 11, color: "#3a4557" }}>{now}</span>
      </div>

      {/* ── Ligne 2 : onglets ── */}
      <nav style={{ display: "flex", gap: 2, padding: "0 20px" }}>
        {NAV.map((item) => {
          const active = path === item.href || path.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              style={{
                display: "flex", alignItems: "center", gap: 5,
                padding: "8px 13px",
                fontSize: 12, fontWeight: 500,
                color: active ? "#f0f4ff" : "#4a5568",
                background: active ? "rgba(255,255,255,.08)" : "transparent",
                borderRadius: "6px 6px 0 0",
                borderBottom: active ? "2px solid #1a6bff" : "2px solid transparent",
                transition: "color .12s, background .12s",
                whiteSpace: "nowrap",
              }}
            >
              {item.label}
              {item.dot && (
                <span style={{
                  width: 5, height: 5, borderRadius: "50%",
                  background: "#e24b4a", display: "inline-block",
                }} />
              )}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
