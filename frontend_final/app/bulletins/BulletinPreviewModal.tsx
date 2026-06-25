"use client";

interface Props {
  preview: any;
  onClose: () => void;
  onImported: () => void;
}

export default function BulletinPreviewModal({ preview, onClose, onImported }: Props) {
  const handleImport = async () => {
    const form = new FormData();
    form.append("file", preview.file);

    await fetch("/api/bulletins/import", {
      method: "POST",
      body: form
    });

    onImported();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center">
      <div className="bg-white p-6 rounded shadow-lg w-2/3">
        <h2 className="text-xl font-bold mb-4">Prévisualisation du bulletin</h2>

        <p>Lignes détectées : {preview.lignes_detectees}</p>

        <table className="w-full mt-4 border">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-2 border">Code</th>
              <th className="p-2 border">Paramètre</th>
              <th className="p-2 border">Résultat</th>
            </tr>
          </thead>
          <tbody>
            {preview.data.map((l: any, i: number) => (
              <tr key={i}>
                <td className="p-2 border">{l.code}</td>
                <td className="p-2 border">{l.parametre}</td>
                <td className="p-2 border">{l.resultat_brut}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-end mt-4 gap-2">
          <button className="px-4 py-2 bg-gray-300 rounded" onClick={onClose}>
            Annuler
          </button>
          <button className="px-4 py-2 bg-green-600 text-white rounded" onClick={handleImport}>
            Importer
          </button>
        </div>
      </div>
    </div>
  );
}
