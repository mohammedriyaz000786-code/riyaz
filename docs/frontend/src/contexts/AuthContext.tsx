import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../services/api";

type User = {
  id: number;
  email: string;
  display_name: string;
  email_verified_at: string | null;
  active_organization: string | null;
  is_staff: boolean;
};

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: { email: string; password: string; organization_name: string; display_name?: string }) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = async () => {
    if (!localStorage.getItem("access")) {
      setUser(null);
      setLoading(false);
      return;
    }
    const { data } = await api.get("/auth/me/");
    setUser(data);
    setLoading(false);
  };

  useEffect(() => {
    refreshUser().catch(() => {
      setUser(null);
      setLoading(false);
    });
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      login: async (email, password) => {
        const { data } = await api.post("/auth/login/", { email, password });
        localStorage.setItem("access", data.access);
        localStorage.setItem("refresh", data.refresh);
        await refreshUser();
      },
      register: async (payload) => {
        const { data } = await api.post("/auth/register/", payload);
        localStorage.setItem("access", data.access);
        localStorage.setItem("refresh", data.refresh);
        await refreshUser();
      },
      logout: async () => {
        const refresh = localStorage.getItem("refresh");
        try {
          await api.post("/auth/logout/", { refresh });
        } finally {
          localStorage.removeItem("access");
          localStorage.removeItem("refresh");
          setUser(null);
        }
      },
      refreshUser,
    }),
    [user, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
