export async function login(email, password) {
  
  const res = await fetch("http://localhost:4001/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });

  if (!res.ok) {
    throw new Error("Identifiants incorrects");
  }

  const data = await res.json();

  // Stocker le token
  localStorage.setItem("token", data.token);

  // Stocker le rôle dans un cookie (pour ton middleware Next.js)
  document.cookie = `role=${data.user.role}; path=/`;

  return data.user;
}
