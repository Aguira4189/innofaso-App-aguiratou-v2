"use client";

import { useState } from "react";

export default function ExcelImport() {
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState("");

  async function upload() {
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("http://localhost:4001/api/import/excel", {
      method: "POST",
      body: formData
    });

    const data = await res.json();
    setMessage(data.message || "Import terminé");
  }

  return (
    <div style={{ padding: 20 }}>
      <h3>Importer un fichier Excel</h3>

      <input
        type="file"
        accept=".xlsx,.xls"
        onChange={(e) => setFile(e.target.files?.[0] || null)}
      />

      <button
        onClick={upload}
        style={{
          marginTop: 10,
          padding: "6px 12px",
          background: "#2563eb",
          color: "white",
          borderRadius: 6
        }}
      >
        Importer
      </button>

      {message && (
        <div style={{ marginTop: 10, color: "green" }}>{message}</div>
      )}
    </div>
  );
}
