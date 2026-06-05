import { create } from "zustand";
import { api, tokenStore } from "../lib/api";
import { queryClient } from "../lib/query-client";

// ─── Types ───────────────────────────────────────────────────────────────────
interface UserInfo {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber: string | null;
  role: "student" | "group_leader" | "admin";
  status: "pending" | "active" | "suspended";
  school: string | null;
  gradeLevel: number | null;
  branchId: number | null;
  image: string | null;
  createdAt: string;
  updatedAt: string;
}

interface SessionInfo {
  id: string;
  token: string;
  expiresAt: string;
}

interface LoginResponse {
  user: UserInfo;
  session: SessionInfo;
}

interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  school?: string;
  gradeLevel?: number;
  branchId: number;
}

// ─── Store ───────────────────────────────────────────────────────────────────
interface AuthState {
  user: UserInfo | null;
  isLoading: boolean;
  hydrate: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (updated: Partial<UserInfo>) => void;
}

export const useAuth = create<AuthState>((set) => ({
  user: null,
  isLoading: true, // Will be set to false after hydration

  hydrate: async () => {
    try {
      const token = await tokenStore.get();
      if (!token) return;
      const res = await api.get<{ data: UserInfo }>("/users/me");
      set({ user: res.data });
    } catch {
      await tokenStore.remove();
    } finally {
      set({ isLoading: false });
    }
  },

  login: async (email, password) => {
    queryClient.clear();
    const res = await api.post<{ data: LoginResponse }>("/auth/login", {
      email,
      password,
    });
    await tokenStore.set(res.data.session.token);
    set({ user: res.data.user });
  },

  register: async (data) => {
    queryClient.clear();
    const res = await api.post<{ data: UserInfo }>("/auth/register", data);
    // After registration, user is "pending" — we set them so the
    // auth guard can redirect to the pending screen.
    set({ user: res.data });
  },

  logout: async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // best-effort
    } finally {
      await tokenStore.remove();
      queryClient.clear();
      set({ user: null });
    }
  },

  updateUser: (updated) => {
    set((state) => ({
      user: state.user ? { ...state.user, ...updated } : state.user,
    }));
  },
}));
