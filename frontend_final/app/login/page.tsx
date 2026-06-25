"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault();
   const res = await fetch("http://localhost:3001/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      setError("Identifiants incorrects");
      return;
    }

    const data = await res.json();

    document.cookie = `role=${data.role}; path=/`;
    document.cookie = `nom=${data.nom}; path=/`;

    router.push("/");
  };

  return (
    <div style={{ maxWidth: 350, margin: "80px auto" }}>
      <h1>Connexion</h1>

      <form
        onSubmit={handleLogin}
        style={{ display: "flex", flexDirection: "column", gap: 16 }}
      >
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{
            padding: 10,
            borderRadius: 6,
            background: "#1e293b",
            border: "1px solid rgba(148,163,184,0.3)",
            color: "white",
          }}
        />

        <input
          type="password"
          placeholder="Mot de passe"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{
            padding: 10,
            borderRadius: 6,
            background: "#1e293b",
            border: "1px solid rgba(148,163,184,0.3)",
            color: "white",
          }}
        />

        {error && <p style={{ color: "red" }}>{error}</p>}

        <button
          type="submit"
          style={{
            padding: 10,
            borderRadius: 6,
            background: "#0ea5e9",
            border: "none",
            color: "white",
            cursor: "pointer",
          }}
        >
          Se connecter
        </button>
      </form>
    </div>
  );
}



   