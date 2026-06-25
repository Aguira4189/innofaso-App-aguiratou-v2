"use client";

import React from "react";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";

interface HistoryItem {
  id: number | string;
  date: string;
  code: string;
  point: string;
  semaine: string;
  resultat: "SC" | "NS" | "N2";
  commentaire?: string;
}

export default function HistoryTable({ data }: { data: HistoryItem[] }) {
  // Tri du plus récent au plus ancien
  const sorted = [...data].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const badgeColor = (level: string) =>
    level === "N2"
      ? "#EF4444"
      : level === "NS"
      ? "#F59E0B"
      : "#10B981";

  return (
    <div
      style={{
        background: "#0E1625",
        padding: 20,
        borderRadius: 12,
        border: "1px solid #1A2333",
        color: "#fff",
      }}
      aria-label="Historique des mesures microbiologiques"
    >
      <div
        style={{
          fontSize: 18,
          fontWeight: 700,
          marginBottom: 16,
        }}
      >
        Historique des mesures
      </div>

      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          fontSize: 13,
        }}
      >
        <thead>
          <tr style={{ color: "#BFC6D1", textAlign: "left" }}>
            <th style={{ paddingBottom: 8 }}>Date</th>
            <th style={{ paddingBottom: 8 }}>Code</th>
            <th style={{ paddingBottom: 8 }}>Point</th>
            <th style={{ paddingBottom: 8 }}>Semaine</th>
            <th style={{ paddingBottom: 8 }}>Résultat</th>
            <th style={{ paddingBottom: 8 }}>Commentaire</th>
          </tr>
        </thead>

        <tbody>
          {sorted.map((item) => {
            const relative = formatDistanceToNow(new Date(item.date), {
              addSuffix: true,
              locale: fr,
            });

            return (
              <tr
                key={item.id}
                style={{
                  borderTop: "1px solid #1A2333",
                  transition: "background 0.2s ease",
                }}
                onMouseEnter={(e) =>
                  ((e.currentTarget as HTMLTableRowElement).style.background =
                    "#131D2E")
                }
                onMouseLeave={(e) =>
                  ((e.currentTarget as HTMLTableRowElement).style.background =
                    "transparent")
                }
              >
                <td style={{ padding: "10px 0", color: "#BFC6D1" }}>
                  {relative}
                </td>

                <td style={{ padding: "10px 0" }}>{item.code}</td>

                <td style={{ padding: "10px 0" }}>{item.point}</td>

                <td style={{ padding: "10px 0", color: "#BFC6D1" }}>
                  {item.semaine}
                </td>

                <td style={{ padding: "10px 0" }}>
                  <span
                    style={{
                      padding: "4px 8px",
                      borderRadius: 6,
                      background: badgeColor(item.resultat),
                      color: "#fff",
                      fontWeight: 600,
                      fontSize: 12,
                    }}
                  >
                    {item.resultat}
                  </span>
                </td>

                <td style={{ padding: "10px 0", color: "#9CA3AF" }}>
                  {item.commentaire || "—"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {sorted.length === 0 && (
        <div style={{ color: "#9CA3AF", marginTop: 12 }}>
          Aucun historique disponible.
        </div>
      )}
    </div>
  );
}
