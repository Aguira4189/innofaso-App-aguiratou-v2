// components/StatusDistributionChart.tsx
"use client";
import { Doughnut } from "react-chartjs-2";
import { StatusDistribution } from "../app/lib/types";

interface Props { data: StatusDistribution; }

export default function StatusDistributionChart({ data }: Props) {
  const chartData = {
    labels: ["SC", "NS", "N2"],
    datasets: [{ data: [data.SC, data.NS, data.N2], backgroundColor: ["#10b981","#f59e0b","#ef4444"] }]
  };
  return <div style={{ width: 260, height: 260 }}><Doughnut data={chartData} /></div>;
}
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from "chart.js";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend
);
