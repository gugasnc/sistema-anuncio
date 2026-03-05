const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://127.0.0.1:8000";

export function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

export function setToken(token: string) {
  localStorage.setItem("token", token);
}

export function clearToken() {
  localStorage.removeItem("token");
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    ...(options.headers as any),
  };

  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = headers["Content-Type"] || "application/json";
  }

  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Erro ${res.status}`);
  }
  return (await res.json()) as T;
}

export const api = {
  register: (email: string, password: string) =>
    request<{ access_token: string }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  login: (email: string, password: string) =>
    request<{ access_token: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  createProduct: (payload: { name: string; brand?: string; specs?: Record<string, any> }) =>
    request<{ product_id: number }>("/ads/product", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  uploadImages: async (productId: number, files: File[]) => {
    const fd = new FormData();
    files.forEach((f) => fd.append("files", f));
    return request<{ saved: string[] }>(`/ads/product/${productId}/images`, {
      method: "POST",
      body: fd,
    });
  },

  generateAd: (productId: number) =>
    request<{ ad_session_id: number; result: any }>(`/ads/generate/${productId}`, {
      method: "POST",
    }),

  getAd: (adSessionId: number) =>
    request<{ id: number; status: string; result: any }>(`/ads/${adSessionId}`, {
      method: "GET",
    }),
};