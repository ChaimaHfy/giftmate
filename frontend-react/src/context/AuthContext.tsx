// src/context/AuthContext.tsx
// Auth context: stores token + user in localStorage and exposes login/logout helpers

import React, { createContext, useContext, useMemo, useState } from "react";
import type { AuthUser, LoginPayload, LoginResponse } from "../services/api/authApi";
import { login as loginApi } from "../services/api/authApi";

type AuthContextType = {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const AUTH_CHANGED_EVENT = "giftmate-auth-changed";

// Read user object from localStorage
function readStoredUser(): AuthUser | null {
  const raw = localStorage.getItem("authUser");
  if (!raw) return null;

  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    localStorage.removeItem("authUser");
    return null;
  }
}

// notify other app parts (like CartContext) that auth changed
function broadcastAuthChanged() {
  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("authToken"));
  const [user, setUser] = useState<AuthUser | null>(() => readStoredUser());

  const handleLogin = async (payload: LoginPayload) => {
    const response: LoginResponse = await loginApi(payload);

    // persist first so CartContext can immediately resolve the correct user cart key
    localStorage.setItem("authToken", response.token);
    localStorage.setItem("authUser", JSON.stringify(response.user));

    setToken(response.token);
    setUser(response.user);

    broadcastAuthChanged();
  };

  const handleLogout = () => {
    // remove auth info, but do NOT clear carts
    localStorage.removeItem("authToken");
    localStorage.removeItem("authUser");

    setToken(null);
    setUser(null);

    broadcastAuthChanged();
  };

  const value: AuthContextType = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: !!token,
      login: handleLogin,
      logout: handleLogout,
    }),
    [user, token]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
};