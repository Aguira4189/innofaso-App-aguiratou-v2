"use client";

import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
} from "chart.js";

ChartJS.register(LineElement, PointElement, CategoryScale, LinearScale, Tooltip, Legend);

interface HistoryEntry {
  semaine: number;
  annee: number;
  resultat: string;
}

export default function PointHistoryStatusChart({ history }: { history: HistoryEntry[] }) {
  if (!history || history.length === 0) {
    return <div>Aucune donnée disponible.</div>;
  }

  const labels = history.map((h) => `S${h.semaine}/${h.annee}`);

  const convert = (value: string) => {
    if (value === "SC") return 1;
    if (value === "NS") return 2;
    if (value === "N2") return 3;
    return 0;
  };

  const data = {
    labels,
    datasets: [
      {
        label: "Statut (1=SC, 2=NS, 3=N2)",
        data: history.map((h) => convert(h.resultat)),
        borderColor: "#2563eb",
        backgroundColor: "rgba(37,99,235,0.3)",
        tension: 0.3
      }
    ]
  };

  const options = {
    responsive: true,
    scales: {
      y: {
        min: 0,
        max: 3,
        ticks: {
          stepSize: 1,
          callback: (value: number | string) => {
            if (value === 1) return "SC";
            if (value === 2) return "NS";
            if (value === 3) return "N2";
            return "";
          }
        }
      }
    }
  };

  return <Line data={data} options={options} />;
}