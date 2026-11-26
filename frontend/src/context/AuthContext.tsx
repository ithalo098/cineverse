import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type User } from "../lib/api";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [attempted, setAttempted] = useState(false);
  const { data, isLoading } = useQuery({
    queryKey: ["me"],
    queryFn: async () => (await api.get<{ user: User }>("/auth/me")).data.user,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (!isLoading) setAttempted(true);
  }, [isLoading]);

  const login = useCallback(async (email: string, password: string) => {
    const { data } = await api.post<{ user: User }>("/auth/login", { email, password });
    queryClient.setQueryData(["me"], data.user);
  }, [queryClient]);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const { data } = await api.post<{ user: User }>("/auth/register", { name, email, password });
    queryClient.setQueryData(["me"], data.user);
  }, [queryClient]);

  const logout = useCallback(async () => {
    await api.post("/auth/logout");
    queryClient.setQueryData(["me"], null);
  }, [queryClient]);

  return (
    <AuthContext.Provider value={{ user: data ?? null, loading: isLoading || !attempted, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth deve ser usado dentro de AuthProvider.");
  return ctx;
}
