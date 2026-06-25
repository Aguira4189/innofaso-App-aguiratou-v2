"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

interface Ligne {
  code: string;
  parametre: string;
  resultat_brut: string;
  resultat_qualificatif: string | null;
  resultat_numerique: number | null;
  date_analyse: string | null;
  date_lecture: string | null;
  type_prelevement: string | null;
  replicat: number;
}

interface BulletinDetails {
  reference_bulletin: string;
  numero_lot: string;
  semaine: number;
  annee: number;
  lignes: Ligne[];
}

export default function BulletinDetailsPage() {
  const params = useParams();
  const id = params?.id;

  const [details, setDetails] = useState<BulletinDetails | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchDetails = async () => {
    const res = await fetch(`/api/bulletins/details/${id}`);
    const data = await res.json();
    setDetails(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchDetails();
  }, [id]);

  if (loading) return <p className="p-6">Chargement...</p>;
  if (!details) return <p className="p-6">Aucun détail trouvé</p>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">
        Bulletin {details.reference_bulletin}
      </h1>

      <div className="mb-6">
        <p><strong>Lot :</strong> {details.numero_lot}</p>
        <p><strong>Semaine :</strong> {details.semaine}</p>
        <p><strong>Année :</strong> {details.annee}</p>
        <p><strong>Lignes :</strong> {details.lignes.length}</p>
      </div>

      <table className="w-full border">
        <thead>
          <tr className="bg-gray-100">
            <th className="p-2 border">Code</th>
            <th className="p-2 border">Paramètre</th>
            <th className="p-2 border">Résultat brut</th>
            <th className="p-2 border">Résultat qualif.</th>
            <th className="p-2 border">Résultat num.</th>
            <th className="p-2 border">Analyse</th>
            <th className="p-2 border">Lecture</th>
            <th className="p-2 border">Type prélèvement</th>
            <th className="p-2 border">Rép.</th>
          </tr>
        </thead>

        <tbody>
          {details.lignes.map((l, i) => (
            <tr key={i}>
              <td className="p-2 border">{l.code}</td>
              <td className="p-2 border">{l.parametre}</td>
              <td className="p-2 border">{l.resultat_brut}</td>
              <td className="p-2 border">{l.resultat_qualificatif}</td>
              <td className="p-2 border">{l.resultat_numerique}</td>
              <td className="p-2 border">{l.date_analyse}</td>
              <td className="p-2 border">{l.date_lecture}</td>
              <td className="p-2 border">{l.type_prelevement}</td>
              <td className="p-2 border">{l.replicat}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
