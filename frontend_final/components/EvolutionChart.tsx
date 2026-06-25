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

ChartJS.register(
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
);

interface EvolutionPoint {
  semaine: number;
  sc: number;
  ns: number;
  n2: number;
}

interface Props {
  data: EvolutionPoint[];
}

export default function EvolutionChart({ data }: Props) {
  if (!data?.length) {
    return <div>Aucune donnée disponible</div>;
  }

  const chartData = {
    labels: data.map((d) => `S${d.semaine}`),
    datasets: [
      {
        label: "SC",
        data: data.map((d) => d.sc),
        borderColor: "#22c55e",
        backgroundColor: "rgba(34,197,94,0.2)",
        tension: 0.3
      },
      {
        label: "NS",
        data: data.map((d) => d.ns),
        borderColor: "#f97316",
        backgroundColor: "rgba(249,115,22,0.2)",
        tension: 0.3
      },
      {
        label: "N2",
        data: data.map((d) => d.n2),
        borderColor: "#ef4444",
        backgroundColor: "rgba(239,68,68,0.2)",
        tension: 0.3
      }
    ]
  };

  return <Line data={chartData} />;
}