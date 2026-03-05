"use client";

import { useState } from "react";
import { api, setToken, getToken } from "@/lib/api";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Se já tem token, manda pro dashboard
  if (typeof window !== "undefined" && getToken()) {
    router.replace("/dashboard");
  }

  async function submit() {
    setErr(null);
    setLoading(true);
    try {
      const r =
        mode === "login"
          ? await api.login(email, password)
          : await api.register(email, password);
      setToken(r.access_token);
      router.push("/dashboard");
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: 520, margin: "40px auto", fontFamily: "Arial" }}>
      <h1>Gerador de Anúncios (ML)</h1>
      <p style={{ color: "#666" }}>
        {mode === "login" ? "Entrar" : "Criar conta"} para usar o painel.
      </p>

      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <button onClick={() => setMode("login")} disabled={mode === "login"}>
          Login
        </button>
        <button onClick={() => setMode("register")} disabled={mode === "register"}>
          Cadastro
        </button>
      </div>

      <div style={{ display: "grid", gap: 10 }}>
        <input
          placeholder="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{ padding: 10 }}
        />
        <input
          placeholder="senha"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ padding: 10 }}
        />

        <button onClick={submit} disabled={loading || !email || !password} style={{ padding: 10 }}>
          {loading ? "Aguarde..." : mode === "login" ? "Entrar" : "Criar conta"}
        </button>

        {err && <pre style={{ color: "crimson", whiteSpace: "pre-wrap" }}>{err}</pre>}
      </div>

      <hr style={{ margin: "24px 0" }} />
      <p style={{ color: "#666", fontSize: 12 }}>
        Backend: {process.env.NEXT_PUBLIC_API_BASE}
      </p>
    </main>
  );
}