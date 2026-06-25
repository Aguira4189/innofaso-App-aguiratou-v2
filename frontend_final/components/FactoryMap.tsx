"use client";

import React, { useRef, useState, useCallback, useEffect } from "react";
import { ZONES, Zone, SamplingPoint } from "../app/data/factoryData";
import ZoneDetailsPanel from "../components/ZoneDetailsPanel";
import PointDetailsPanel from "../components/PointDetailsPanel";
import { getLastResult } from "../app/lib/api";


export interface FactoryMapProps {
  zones: {
    code: string;
    name: string;
    status: string;
    last?: string;
    pointId?: string | number;
  }[];
  onPointSelect?: (point: any, zone?: any) => void;
}
const POINT_COLORS: Record<string, string> = {
  SC: "#22c55e",
  NS: "#f97316",
  N2: "#ef4444",
  NONE: "#6b7280",
  sans_donnees: "#6b7280"
};


interface BackendZone {
  id: number;
  code: string;
  name: string;
  status: "conforme" | "attention" | "non_conforme" | "sans_donnees";
  last_value_ufc: number | null;
  threshold_attention: number;
  threshold_critique: number;
}

interface Props {
  backendZones?: BackendZone[];
  onPointSelect?: (point: SamplingPoint, zone: Zone) => void;
}

const VW = 1515;
const VH = 490;
const px = (p: number) => (p / 100) * VW;
const py = (p: number) => (p / 100) * VH;

const GRAY_ZONE_FILL = "#E9ECEF";
const GRAY_ZONE_STROKE = "#6B7280";

const COLOR_BY_STATUS: Record<string, string> = {
  conforme: "#D8F3DC",
  attention: "#FAEDCD",
  non_conforme: "#F8D7DA",
  sans_donnees: GRAY_ZONE_FILL
};

export default function FactoryMap({ backendZones = [], onPointSelect }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);

  const [vb, setVb] = useState({ x: 0, y: 0, w: VW, h: VH });
  const [selectedZone, setSelectedZone] =
    useState<(Zone & { backend?: BackendZone }) | null>(null);
  const [selectedPoint, setSelectedPoint] = useState<SamplingPoint | null>(null);
  const [selectedPointZone, setSelectedPointZone] = useState<Zone | null>(null);

  const [hovZone, setHovZone] = useState<string | null>(null);
  const [hovPt, setHovPt] = useState<string | null>(null);

  const [pointStatuses, setPointStatuses] = useState<Record<string, string>>({});

  useEffect(() => {
    async function loadStatuses() {
      const statuses: Record<string, string> = {};

      for (const zone of ZONES) {
        for (const pt of zone.points) {
          try {
            const data = await getLastResult(pt.id);
            statuses[pt.id] = data.resultat ?? "NONE";
          } catch {
            statuses[pt.id] = "NONE";
          }
        }
      }

      setPointStatuses(statuses);
    }

    loadStatuses();
  }, []);

  const panning = useRef(false);
  const lastMouse = useRef({ x: 0, y: 0 });

  const mergedZones: (Zone & { backend?: BackendZone })[] = ZONES.map((z) => {
    const backend = backendZones.find((b) => b.code === z.id);
    return { ...z, backend };
  });

  const setView = (x: number, y: number, w: number, h: number) => setVb({ x, y, w, h });

  const zoomToZone = useCallback((zone: Zone) => {
    const pad = 60;
    setView(px(zone.x) - pad, py(zone.y) - pad, px(zone.width) + pad * 2, py(zone.height) + pad * 2);
  }, []);

  const reset = useCallback(() => setView(0, 0, VW, VH), []);

  function onWheel(e: React.WheelEvent) {
    e.preventDefault();
    const f = e.deltaY > 0 ? 1.15 : 0.87;

    const rect = svgRef.current!.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * vb.w + vb.x;
    const my = ((e.clientY - rect.top) / rect.height) * vb.h + vb.y;

    const nw = Math.min(VW * 2, Math.max(100, vb.w * f));
    const nh = Math.min(VH * 2, Math.max(60, vb.h * f));

    setView(
      mx - ((mx - vb.x) / vb.w) * nw,
      my - ((my - vb.y) / vb.h) * nh,
      nw,
      nh
    );
  }

  function onMouseDown(e: React.MouseEvent) {
    if (e.button === 0) {
      panning.current = true;
      lastMouse.current = { x: e.clientX, y: e.clientY };
    }
  }

  function onMouseMove(e: React.MouseEvent) {
    if (!panning.current) return;

    const rect = svgRef.current!.getBoundingClientRect();
    const dx = ((e.clientX - lastMouse.current.x) / rect.width) * vb.w;
    const dy = ((e.clientY - lastMouse.current.y) / rect.height) * vb.h;

    lastMouse.current = { x: e.clientX, y: e.clientY };

    setVb((v) => ({ ...v, x: v.x - dx, y: v.y - dy }));
  }

  function onMouseUp() {
    panning.current = false;
  }

  const viewBoxStr = `${vb.x} ${vb.y} ${vb.w} ${vb.h}`;

  return (
    <div style={{ display: "flex", gap: 20, width: "100%", height: "100%" }}>
      <svg
        ref={svgRef}
        viewBox={viewBoxStr}
        style={{
          width: "100%",
          height: "100%",
          display: "block",
          cursor: panning.current ? "grabbing" : "grab",
          borderRadius: 12,
          border: "1px solid #e2e8f0",
          background: "#f5f5f5"
        }}
        onWheel={onWheel}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
      >
        <rect width={VW} height={VH} fill="#f5f5f5" />

        {mergedZones.map((zone) => {
          const zx = px(zone.x);
          const zy = py(zone.y);
          const zw = px(zone.width);
          const zh = py(zone.height);

          const backend = zone.backend;
          const status = backend?.status ?? "sans_donnees";

          const fill = COLOR_BY_STATUS[status];
          const stroke =
            selectedZone?.id === zone.id
              ? "#2563eb"
              : hovZone === zone.id
              ? "#1e40af"
              : GRAY_ZONE_STROKE;

          const strokeW = selectedZone?.id === zone.id ? 3 : hovZone === zone.id ? 2.5 : 1.5;

          return (
            <g key={zone.id}>
              <rect
                x={zx}
                y={zy}
                width={zw}
                height={zh}
                fill={fill}
                stroke={stroke}
                strokeWidth={strokeW}
                style={{ cursor: "pointer" }}
                onClick={() => {
                  setSelectedPoint(null);
                  setSelectedPointZone(null);

                  if (selectedZone?.id === zone.id) {
                    setSelectedZone(null);
                    reset();
                  } else {
                    setSelectedZone(zone);
                    zoomToZone(zone);
                  }
                }}
                onMouseEnter={() => setHovZone(zone.id)}
                onMouseLeave={() => setHovZone(null)}
              />

              <text
                x={zx + zw / 2}
                y={zy + 14}
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill="#1a3a5c"
                style={{ pointerEvents: "none" }}
              >
                {zone.name}
              </text>

              {backend && (
                <circle
                  cx={zx + zw - 8}
                  cy={zy + 8}
                  r={5}
                  fill={COLOR_BY_STATUS[status]}
                  stroke="white"
                  strokeWidth={1.2}
                />
              )}

              {zone.points.map((pt) => {
                const ptx = px(pt.x);
                const pty = py(pt.y);
                const isHovP = hovPt === pt.id;
                const r = isHovP ? 6.5 : 4.5;

                return (
                  <g
                    key={pt.id}
                    style={{ cursor: "pointer" }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedZone(null);
                      setSelectedPoint(pt);
                      setSelectedPointZone(zone);
                      if (onPointSelect) {
                        onPointSelect(pt, zone);
                      }
                    }}
                    onMouseEnter={() => setHovPt(pt.id)}
                    onMouseLeave={() => setHovPt(null)}
                  >
                    <circle
                      cx={ptx}
                      cy={pty}
                      r={r}
                      fill={POINT_COLORS[pointStatuses[pt.id] ?? "NONE"]}
                      stroke="white"
                      strokeWidth={1.2}
                    />

                    {isHovP && (
                      <g>
                        <rect
                          x={ptx + 7}
                          y={pty - 9}
                          width={pt.label.length * 6.2 + 8}
                          height={14}
                          fill="rgba(0,0,0,0.75)"
                          rx={3}
                        />
                        <text
                          x={ptx + 11}
                          y={pty + 1.5}
                          fontSize={8.5}
                          fill="white"
                          fontWeight="700"
                          style={{ pointerEvents: "none" }}
                        >
                          {pt.label}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>

      {selectedPoint ? (
        <PointDetailsPanel point={selectedPoint} zone={selectedPointZone} />
      ) : (
        <ZoneDetailsPanel zone={selectedZone} />
      )}
    </div>
  );
}
