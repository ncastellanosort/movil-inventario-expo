import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { User } from "../../domain/entities/User";
import { AuthRepository } from "../../infrastructure/repositories/AuthRepository";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ user: User; token: string }>;
  register: (email: string, password: string) => Promise<{ user: User; token: string }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const authRepository = new AuthRepository();

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const checkSession = useCallback(async () => {
    try {
      const session = await authRepository.getSession();
      if (session) {
        setUser(session.user);
      }
    } catch {
      // no valid session
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const login = useCallback(async (email: string, password: string) => {
    const result = await authRepository.login(email, password);
    setUser(result.user);
    return result;
  }, []);

  const register = useCallback(async (email: string, password: string) => {
    const result = await authRepository.register(email, password);
    setUser(result.user);
    return result;
  }, []);

  const logout = useCallback(async () => {
    await authRepository.logout();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
