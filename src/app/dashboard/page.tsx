"use client";

import { useState } from "react";
import { api, clearToken, getToken } from "@/lib/api";
import { useRouter } from "next/navigation";

export default function DashboardPage() {
  const router = useRouter();

  // se não tiver token, volta pro login
  if (typeof window !== "undefined" && !getToken()) {
    router.replace("/");
  }

  const [name, setName] = useState("Camisa Social Masculina Slim");
  const [brand, setBrand] = useState("MAG");
  const [specsText, setSpecsText] = useState(
    JSON.stringify(
      { material: "92% poliéster 8% elastano", modelo: "slim", manga: "curta" },
      null,
      2
    )
  );

  const [productId, setProductId] = useState<number | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [adId, setAdId] = useState<number | null>(null);
  const [result, setResult] = useState<any>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function logout() {
    clearToken();
    router.push("/");
  }

  async function createProduct() {
    setErr(null);
    setLoading(true);
    try {
      let specs: any = {};
      try {
        specs = JSON.parse(specsText);
      } catch {
        throw new Error("Specs inválido. Precisa ser JSON.");
      }

      const r = await api.createProduct({ name, brand, specs });
      setProductId(r.product_id);
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function upload() {
    if (!productId) return;
    setErr(null);
    setLoading(true);
    try {
      if (files.length === 0) throw new Error("Selecione ao menos 1 imagem.");
      await api.uploadImages(productId, files);
      alert("Imagens enviadas.");
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function generate() {
    if (!productId) return;
    setErr(null);
    setLoading(true);
    try {
      const r = await api.generateAd(productId);
      setAdId(r.ad_session_id);
      setResult(r.result);
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: 900, margin: "30px auto", fontFamily: "Arial" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1>Dashboard (ML)</h1>
        <button onClick={logout}>Sair</button>
      </div>

      <section style={{ border: "1px solid #ddd", padding: 16, borderRadius: 8, marginTop: 16 }}>
        <h2>1) Criar produto</h2>
        <div style={{ display: "grid", gap: 10 }}>
          <input value={name} onChange={(e) => setName(e.target.value)} style={{ padding: 10 }} />
          <input value={brand} onChange={(e) => setBrand(e.target.value)} style={{ padding: 10 }} />
          <textarea
            value={specsText}
            onChange={(e) => setSpecsText(e.target.value)}
            rows={6}
            style={{ padding: 10, fontFamily: "monospace" }}
          />
          <button onClick={createProduct} disabled={loading}>
            {loading ? "Aguarde..." : "Criar produto"}
          </button>

          {productId && (
            <p>
              <b>product_id:</b> {productId}
            </p>
          )}
        </div>
      </section>

      <section style={{ border: "1px solid #ddd", padding: 16, borderRadius: 8, marginTop: 16 }}>
        <h2>2) Upload de imagens</h2>
        <input
          type="file"
          multiple
          accept="image/*"
          onChange={(e) => setFiles(Array.from(e.target.files || []))}
        />
        <div style={{ marginTop: 10 }}>
          <button onClick={upload} disabled={loading || !productId}>
            {loading ? "Aguarde..." : "Enviar imagens"}
          </button>
        </div>
        <p style={{ color: "#666" }}>Envie pelo menos 1 foto do produto.</p>
      </section>

      <section style={{ border: "1px solid #ddd", padding: 16, borderRadius: 8, marginTop: 16 }}>
        <h2>3) Gerar anúncio</h2>
        <button onClick={generate} disabled={loading || !productId}>
          {loading ? "Gerando..." : "Gerar anúncio"}
        </button>

        {adId && (
          <p style={{ marginTop: 10 }}>
            <b>ad_session_id:</b> {adId}
          </p>
        )}
      </section>

      {err && (
        <section style={{ marginTop: 16 }}>
          <pre style={{ color: "crimson", whiteSpace: "pre-wrap" }}>{err}</pre>
        </section>
      )}

      {result && (
        <section style={{ border: "1px solid #ddd", padding: 16, borderRadius: 8, marginTop: 16 }}>
          <h2>Resultado</h2>

          <h3>Títulos</h3>
          <ul>
            {result.titles?.map((t: string, i: number) => (
              <li key={i}>{t}</li>
            ))}
          </ul>

          <h3>Descrição</h3>
          <pre style={{ background: "#f7f7f7", padding: 12, whiteSpace: "pre-wrap" }}>
            {result.description}
          </pre>

          <h3>Preço sugerido</h3>
          <pre style={{ background: "#f7f7f7", padding: 12 }}>
            {JSON.stringify(result.pricing, null, 2)}
          </pre>

          <h3>Arquivos</h3>
          <p style={{ color: "#666" }}>
            O ZIP é criado no backend em <b>backend/storage</b> e o caminho volta em{" "}
            <b>export_zip_path</b>.
          </p>
          <pre style={{ background: "#f7f7f7", padding: 12 }}>
            {JSON.stringify(result.images, null, 2)}
          </pre>

          {result.export_zip_path && (
            <p>
              <b>ZIP (path):</b> {result.export_zip_path}
            </p>
          )}
        </section>
      )}
    </main>
  );
}