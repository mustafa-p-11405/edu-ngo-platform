import { createContext, useContext, useEffect, useState } from "react";
import { auth, apiClient } from "../lib/api";
import type { UserInfo, LoginInput, LoginResponse } from "shared";
interface AuthContextType {
    user: UserInfo | null;
    isLoading: boolean;
    login: (data: LoginInput) => Promise<void>;
    logout: () => Promise<void>;
}
const AuthContext = createContext<AuthContextType | null>(null);
export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
export function AuthProvider({ children }: {
    children: React.ReactNode;
}) {
    const [user, setUser] = useState<UserInfo | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    useEffect(() => {
        async function loadUser() {
            try {
                const token = await auth.getToken();
                if (token) {
                    const res = await apiClient.get<{
                        data: UserInfo;
                    }>("/users/me");
                    setUser(res.data);
                }
            }
            catch (e) {
                console.error("Failed to load user session", e);
                await auth.removeToken();
                setUser(null);
            }
            finally {
                setIsLoading(false);
            }
        }
        loadUser();
    }, []);
    const login = async (data: LoginInput) => {
        try {
            const res = await apiClient.post<{
                data: LoginResponse;
            }>("/auth/login", data);
            await auth.setToken(res.data.session.token);
            setUser(res.data.user);
        }
        catch (e) {
            throw e;
        }
    };
    const logout = async () => {
        try {
            await apiClient.post("/auth/logout").catch(() => { });
        }
        finally {
            await auth.removeToken();
            setUser(null);
        }
    };
    return (<AuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>);
}
