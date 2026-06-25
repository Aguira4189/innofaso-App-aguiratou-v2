"use client";

import { useEffect, useState } from "react";
import BulletinImportButton from "./BulletinImportButton";

interface Bulletin {
  id: number;
  reference_bulletin: string;
  numero_lot: string;
  semaine: number;
  annee: number;
  nb_lignes: number;
  date_import: string;
}

export default function BulletinsPage() {
  const [bulletins, setBulletins] = useState<Bulletin[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBulletins = async () => {
    setLoading(true);
    const res = await fetch("/api/bulletins/list");
    const data = await res.json();
    setBulletins(data.bulletins || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchBulletins();
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Bulletins Labo</h1>

      <BulletinImportButton onImported={fetchBulletins} />

      {loading ? (
        <p>Chargement...</p>
      ) : (
        <table className="w-full mt-4 border">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-2 border">Référence</th>
              <th className="p-2 border">Lot</th>
              <th className="p-2 border">Semaine</th>
              <th className="p-2 border">Année</th>
              <th className="p-2 border">Lignes</th>
              <th className="p-2 border">Importé le</th>
              <th className="p-2 border">Actions</th>
            </tr>
          </thead>

          <tbody>
            {bulletins.map((b) => (
              <tr key={b.id}>
                <td className="p-2 border">{b.reference_bulletin}</td>
                <td className="p-2 border">{b.numero_lot}</td>
                <td className="p-2 border">{b.semaine}</td>
                <td className="p-2 border">{b.annee}</td>
                <td className="p-2 border">{b.nb_lignes}</td>
                <td className="p-2 border">{b.date_import}</td>
                <td className="p-2 border">
                  <a
                    href={`/bulletins/${b.id}`}
                    className="text-blue-600 underline"
                  >
                    Voir détails
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
