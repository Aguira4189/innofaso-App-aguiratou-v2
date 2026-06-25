"use client";

import React, { useState } from "react";

export default function PlaybookModal({
  alert,
  onClose,
}: {
  alert: any;
  onClose: () => void;
}) {
  const [steps, setSteps] = useState({
    isolate: false,
    clean: false,
    resample: false,
  });

  const [assignedTo, setAssignedTo] = useState("");
  const [evidence, setEvidence] = useState<File | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const toggle = (key: keyof typeof steps) =>
    setSteps({ ...steps, [key]: !steps[key] });

  const handleSubmit = () => {
    setSubmitted(true);
    setTimeout(() => {
      onClose();
    }, 1500);
  };

  return (
    <div
      aria-modal="true"
      role="dialog"
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.55)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        animation: "fadeIn 0.2s ease",
      }}
    >
      <div
        style={{
          width: 420,
          background: "#0E1625",
          borderRadius: 12,
          border: "1px solid #1A2333",
          padding: 20,
          color: "#fff",
          boxShadow: "0 0 20px rgba(0,0,0,0.4)",
          animation: "slideUp 0.25s ease",
        }}
      >
        {/* HEADER */}
        <div
          style={{
            fontSize: 18,
            fontWeight: 700,
            marginBottom: 12,
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          <span>Playbook — {alert.zone}</span>
          <button
            onClick={onClose}
            style={{
              background: "transparent",
              border: "none",
              color: "#BFC6D1",
              fontSize: 20,
              cursor: "pointer",
            }}
          >
            ×
          </button>
        </div>

        {/* INFO */}
        <div style={{ marginBottom: 16, fontSize: 14, color: "#BFC6D1" }}>
          Point : <strong>{alert.point}</strong>  
          <br />
          Niveau :{" "}
          <strong
            style={{
              color:
                alert.level === "N2"
                  ? "#EF4444"
                  : alert.level === "NS"
                  ? "#F59E0B"
                  : "#10B981",
            }}
          >
            {alert.level}
          </strong>
        </div>

        {/* ACTIONS */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 14, marginBottom: 8, color: "#BFC6D1" }}>
            Actions immédiates
          </div>

          {[
            { key: "isolate", label: "Isoler la zone" },
            { key: "clean", label: "Nettoyage ciblé" },
            { key: "resample", label: "Rééchantillonner" },
          ].map((a) => (
            <label
              key={a.key}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 6,
                cursor: "pointer",
              }}
            >
              <input
                type="checkbox"
                checked={steps[a.key as keyof typeof steps]}
                onChange={() => toggle(a.key as keyof typeof steps)}
              />
              <span>{a.label}</span>
            </label>
          ))}
        </div>

        {/* ASSIGNATION */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 14, marginBottom: 6, color: "#BFC6D1" }}>
            Assigner à
          </div>
          <input
            type="text"
            placeholder="Nom du responsable"
            value={assignedTo}
            onChange={(e) => setAssignedTo(e.target.value)}
            style={{
              width: "100%",
              padding: 8,
              borderRadius: 6,
              border: "1px solid #1F2A3A",
              background: "#0B1220",
              color: "#fff",
              fontSize: 14,
            }}
          />
        </div>

        {/* EVIDENCE */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 14, marginBottom: 6, color: "#BFC6D1" }}>
            Ajouter une preuve (photo)
          </div>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setEvidence(e.target.files?.[0] || null)}
            style={{ fontSize: 13 }}
          />
        </div>

        {/* SUBMIT */}
        <button
          onClick={handleSubmit}
          style={{
            width: "100%",
            padding: "10px 0",
            background: submitted ? "#10B981" : "#3B82F6",
            color: "#fff",
            border: "none",
            borderRadius: 6,
            fontSize: 15,
            fontWeight: 600,
            cursor: "pointer",
            transition: "0.2s ease",
          }}
        >
          {submitted ? "✔ Action enregistrée" : "Exécuter le playbook"}
        </button>
      </div>

      {/* ANIMATIONS */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0 }
          to { opacity: 1 }
        }
        @keyframes slideUp {
          from { transform: translateY(20px); opacity: 0 }
          to { transform: translateY(0); opacity: 1 }
        }
      `}</style>
    </div>
  );
}
