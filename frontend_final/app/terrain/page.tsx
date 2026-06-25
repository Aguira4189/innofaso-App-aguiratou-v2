"use client";

import { useEffect, useState } from "react";
import FactoryMap from "@/components/FactoryMap";

const API = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4001";

export default function TerrainPage() {
  const [zones, setZones]   = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/api/mesures/zones`)
      .then(r => r.json())
      .then(data => {
        // Convertit le format backend → format attendu par FactoryMap
        const mapped = (Array.isArray(data) ? data : []).map((z: any) => ({
          code: z.zone_id,
          name: z.zone_nom,
          status: z.statut_zone === "N2" ? "non_conforme"
                : z.statut_zone === "NS" ? "attention"
                : z.statut_zone === "SC" ? "conforme"
                : "sans_donnees",
          nb_sc: z.nb_sc,
          nb_ns: z.nb_ns,
          nb_n2: z.nb_n2,
        }));
        setZones(mapped);
      })
      .catch(() => setZones([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <section>
        <h1>Terrain — Cartographie de l'usine</h1>
        <p>Plan microbiologique interactif · cliquer sur une zone ou un point pour le détail</p>
      </section>

      <section>
        {loading ? (
          <div className="card" style={{ height: 500, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <p>Chargement de la carte…</p>
          </div>
        ) : (
          <div className="card" style={{ height: 520, padding: 12 }}>
            <FactoryMap backendZones={zones} />
          </div>
        )}
      </section>
    </>
  );
}
