"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import Cookies from "js-cookie";
import { api } from "@/lib/api";
import { User } from "@/types";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (credentials: { username: string; password: string }) => Promise<User>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  login: async () => {
    throw new Error("AuthContext not initialized");
  },
  logout: async () => {},
  refreshUser: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchUser = async () => {
    const token = Cookies.get("access_token");
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }
    try {
      const response = await api.get("/auth/me/");
      setUser(response.data);
    } catch {
      Cookies.remove("access_token");
      Cookies.remove("refresh_token");
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const login = async ({ username, password }: { username: string; password: string }): Promise<User> => {
    const response = await api.post("/auth/login/", { username, password });
    const { access, refresh, user: userData } = response.data;
    
    Cookies.set("access_token", access, { expires: 1 });
    Cookies.set("refresh_token", refresh, { expires: 7 });
    setUser(userData);
    return userData;
  };

  const logout = async () => {
    try {
      const refresh = Cookies.get("refresh_token");
      if (refresh) {
        await api.post("/auth/logout/", { refresh });
      }
    } catch {
      // Continue client logout even if backend token blacklist fails
    } finally {
      Cookies.remove("access_token");
      Cookies.remove("refresh_token");
      setUser(null);
      window.location.href = "/login";
    }
  };

  const refreshUser = async () => {
    await fetchUser();
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
