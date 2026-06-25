"use client";

import { useEffect, useState } from "react";
import { getHistoriquePoint } from "@/app/lib/api";



import PointHistoryStatusChart from "../../../../components/PointHistoryStatusChart";

export default function HistoriquePoint({ params }: any) {
  const pointId = Array.isArray(params.id) ? params.id[0] : params.id;

  const [history, setHistory] = useState([]);

  useEffect(() => {
    getHistoriquePoint(pointId).then(setHistory);
  }, [pointId]);

  return (
    <div style={{ padding: 20 }}>
      <h1>Historique du point {pointId}</h1>

      <div style={{ marginTop: 20 }}>
        <PointHistoryStatusChart history={history} />
      </div>

      <h2 style={{ marginTop: 30 }}>Détails des mesures</h2>
      <ul>
        {history.map((h: any, i: number) => (
          <li key={i}>
            S{h.semaine}/{h.annee} — {h.resultat}
            {h.commentaire ? ` — ${h.commentaire}` : ""}
          </li>
        ))}
      </ul>
    </div>
  );
}
