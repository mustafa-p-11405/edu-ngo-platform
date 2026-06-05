import * as SecureStore from "expo-secure-store";

// ─── Config ──────────────────────────────────────────────────────────────────
const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3000";
const TOKEN_KEY = "edu_ngo_session_token";

// ─── Token helpers ───────────────────────────────────────────────────────────
export const tokenStore = {
  get: () => SecureStore.getItemAsync(TOKEN_KEY),
  set: (token: string) => SecureStore.setItemAsync(TOKEN_KEY, token),
  remove: () => SecureStore.deleteItemAsync(TOKEN_KEY),
};

// ─── Error class ─────────────────────────────────────────────────────────────
export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

// ─── Core fetch wrapper ──────────────────────────────────────────────────────
async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = await tokenStore.get();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers: { ...headers, ...(options.headers as Record<string, string>) },
    });

    // Session expired or invalidated — clear local token
    if (res.status === 401 && token) {
      await tokenStore.remove();
    }

    const text = await res.text();
    const body = text ? JSON.parse(text) : {};

    if (!res.ok) {
      throw new ApiError(
        body.message ?? "İstek başarısız oldu",
        res.status,
        body.code,
      );
    }

    return body as T;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError("Ağ hatası — sunucuya ulaşılamıyor", 0, "NETWORK_ERROR");
  }
}

// ─── Convenience methods ─────────────────────────────────────────────────────
export const api = {
  get: <T>(path: string) => request<T>(path),

  post: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: "POST",
      body: body ? JSON.stringify(body) : undefined,
    }),

  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: "PATCH",
      body: body ? JSON.stringify(body) : undefined,
    }),

  delete: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: "DELETE",
      body: body ? JSON.stringify(body) : undefined,
    }),
};
