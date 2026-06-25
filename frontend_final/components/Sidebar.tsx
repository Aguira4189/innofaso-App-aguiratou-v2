"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "classnames";

export default function Sidebar() {
  const pathname = usePathname();

  // 🔥 Récupération du rôle depuis le cookie
  const role =
    typeof document !== "undefined"
      ? document.cookie
          .split("; ")
          .find((c) => c.startsWith("role="))
          ?.split("=")[1]
      : null;

  // 🔥 Navigation dynamique selon rôle
  const navItems = [
    { href: "/dashboard", label: "Tableau de bord", roles: ["operateur", "qualite", "admin"] },
    { href: "/cartographie", label: "Cartographie", roles: ["operateur", "qualite", "admin"] },
    { href: "/historique", label: "Historique", roles: ["operateur", "qualite", "admin"] },
    { href: "/alertes", label: "Alertes", roles: ["operateur", "qualite", "admin"] },

    // Qualité + Admin
    { href: "/saisie-import", label: "Saisie & Import", roles: ["qualite", "admin"] },

    // Admin only
    { href: "/administration", label: "Administration", roles: ["admin"] }
  ];

  return (
    <aside
      style={{
        width: "var(--sidebar-width)",
        borderRight: "1px solid rgba(148,163,184,0.18)",
        padding: "18px 16px",
        display: "flex",
        flexDirection: "column",
        gap: 18
      }}
    >
      {/* HEADER */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: 12,
            background:
              "radial-gradient(circle at 0 0, #38bdf8 0, #0ea5e9 35%, #1d4ed8 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 700,
            fontSize: 16,
            color: "#0b1120",
            boxShadow: "0 0 0 1px rgba(15,23,42,0.9)"
          }}
        >
          I
        </div>
        <div>
          <div style={{ fontSize: 15, fontWeight: 600 }}>InnoFaso</div>
          <div style={{ fontSize: 11, color: "var(--text-muted)" }}>Surveillance Micro</div>
        </div>
      </div>

      {/* TITLE */}
      <div
        style={{
          fontSize: 11,
          textTransform: "uppercase",
          letterSpacing: "0.12em",
          color: "var(--text-muted)",
          marginBottom: 4
        }}
      >
        Navigation
      </div>

      {/* NAVIGATION */}
      <nav style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {navItems
          .filter((item) => item.roles.includes(role || "operateur"))
          .map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx("sidebar-link", { active })}
                style={{
                  padding: "8px 10px",
                  borderRadius: 999,
                  fontSize: 13,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  color: active ? "#e5e7eb" : "var(--text-muted)",
                  background: active
                    ? "linear-gradient(90deg,#0f172a,#020617)"
                    : "transparent",
                  border: active
                    ? "1px solid rgba(148,163,184,0.6)"
                    : "1px solid transparent",
                  cursor: "pointer",
                  transition: "all 0.18s ease"
                }}
              >
                <span>{item.label}</span>
              </Link>
            );
          })}
      </nav>

      {/* FOOTER */}
      <div style={{ marginTop: "auto", fontSize: 11, color: "var(--text-muted)" }}>
        <div>InnoFaso</div>
        <div>Ouagadougou · Temps réel</div>
      </div>
    </aside>
  );
}
