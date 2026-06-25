"use client";

import { useState } from "react";
import BulletinPreviewModal from "./BulletinPreviewModal";

interface Props {
  onImported: () => void;
}

export default function BulletinImportButton({ onImported }: Props) {
  const [previewData, setPreviewData] = useState<any>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const form = new FormData();
    form.append("file", file);

    const res = await fetch("/api/bulletins/preview", {
      method: "POST",
      body: form
    });

    const data = await res.json();
    setPreviewData({ file, ...data });
  };

  return (
    <>
      <label className="bg-blue-600 text-white px-4 py-2 rounded cursor-pointer">
        Importer un bulletin
        <input type="file" className="hidden" onChange={handleFile} />
      </label>

      {previewData && (
        <BulletinPreviewModal
          preview={previewData}
          onClose={() => setPreviewData(null)}
          onImported={onImported}
        />
      )}
    </>
  );
}
