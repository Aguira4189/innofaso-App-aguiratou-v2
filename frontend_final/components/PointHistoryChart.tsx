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
  date_mesure: string;
  ufc: number;
  seuil: number;
}

interface Props {
  history: HistoryEntry[];
}

export default function PointHistoryChart({ history }: Props) {
  if (!history || history.length === 0) {
    return <div style={{ fontSize: 12, color: "#9ca3af" }}>Aucune donnée historique.</div>;
  }

  const labels = history.map((h) => new Date(h.date_mesure).toLocaleDateString("fr-FR"));
  const ufcValues = history.map((h) => h.ufc);
  const seuilValues = history.map((h) => h.seuil);

  const data = {
    labels,
    datasets: [
      {
        label: "UFC/cm²",
        data: ufcValues,
        borderColor: "#2563eb",
        backgroundColor: "rgba(37, 99, 235, 0.15)",
        tension: 0.3,
        fill: true
      },
      {
        label: "Seuil",
        data: seuilValues,
        borderColor: "#ef4444",
        borderDash: [5, 5],
        backgroundColor: "transparent",
        tension: 0,
        pointRadius: 0
      }
    ]
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: "top" as const,
        labels: { color: "#9ca3af", font: { size: 11 } }
      },
      tooltip: { mode: "index" as const, intersect: false }
    },
    scales: {
      x: {
        ticks: { color: "#9ca3af", font: { size: 10 } },
        grid: { color: "rgba(148,163,184,0.1)" }
      },
      y: {
        beginAtZero: true,
        ticks: { color: "#9ca3af", font: { size: 10 } },
        grid: { color: "rgba(148,163,184,0.1)" }
      }
    }
  };

  return <Line data={data} options={options} />;
}