const API = import.meta.env.VITE_API_URL || "http://localhost:3333";
const KEY = "cl_admin_token";

export const getToken = () => localStorage.getItem(KEY);
export const setToken = (t: string | null) => (t ? localStorage.setItem(KEY, t) : localStorage.removeItem(KEY));

export async function api<T = any>(path: string, opts: { method?: string; body?: unknown } = {}): Promise<T> {
  const res = await fetch(`${API}/admin${path}`, {
    method: opts.method || "GET",
    headers: { "Content-Type": "application/json", ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}) },
    body: opts.body ? JSON.stringify(opts.body) : undefined
  });
  if (res.status === 401 && path !== "/login") { setToken(null); window.location.href = "/login"; }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Erro ${res.status}`);
  return data as T;
}

/** Envio de arquivos (multipart). Não define Content-Type: o navegador monta o boundary. */
export async function uploadFiles<T = any>(path: string, form: FormData): Promise<T> {
  const res = await fetch(`${API}/admin${path}`, {
    method: "POST",
    headers: getToken() ? { Authorization: `Bearer ${getToken()}` } : {},
    body: form
  });
  if (res.status === 401) { setToken(null); window.location.href = "/login"; }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Erro ${res.status}`);
  return data as T;
}
