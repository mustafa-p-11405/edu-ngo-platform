const BASE_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000";
import * as SecureStore from "expo-secure-store";
export const TOKEN_KEY = "edu_ngo_auth_token";
export const auth = {
    getToken: () => SecureStore.getItemAsync(TOKEN_KEY),
    setToken: (token: string) => SecureStore.setItemAsync(TOKEN_KEY, token),
    removeToken: () => SecureStore.deleteItemAsync(TOKEN_KEY),
};
class ApiError extends Error {
    constructor(message: string, public status: number, public code?: string) {
        super(message);
        this.name = "ApiError";
    }
}
async function fetchWithErrorHandling(url: string, options: RequestInit = {}) {
    const token = await auth.getToken();
    try {
        const response = await fetch(url, {
            ...options,
            headers: {
                "Content-Type": "application/json",
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
                ...options.headers,
            },
        });
        if (response.status === 401 && token) {
            await auth.removeToken();
        }
        if (!response.ok) {
            const error = await response.json().catch(() => ({}));
            throw new ApiError(error.message || "İstek başarısız oldu", response.status, error.code);
        }
        const text = await response.text();
        return text ? JSON.parse(text) : {};
    }
    catch (error) {
        if (error instanceof ApiError)
            throw error;
        throw new ApiError("Ağ hatası", 0, "NETWORK_ERROR");
    }
}
export const apiClient = {
    get: <T>(path: string, init?: RequestInit): Promise<T> => fetchWithErrorHandling(`${BASE_URL}${path}`, { ...init, method: "GET" }),
    post: <T>(path: string, body?: unknown, init?: RequestInit): Promise<T> => fetchWithErrorHandling(`${BASE_URL}${path}`, {
        ...init,
        method: "POST",
        body: body ? JSON.stringify(body) : undefined,
    }),
    patch: <T>(path: string, body?: unknown, init?: RequestInit): Promise<T> => fetchWithErrorHandling(`${BASE_URL}${path}`, {
        ...init,
        method: "PATCH",
        body: body ? JSON.stringify(body) : undefined,
    }),
    delete: <T>(path: string, init?: RequestInit): Promise<T> => fetchWithErrorHandling(`${BASE_URL}${path}`, { ...init, method: "DELETE" }),
};
