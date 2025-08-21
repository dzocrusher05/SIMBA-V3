// src/context/AuthProvider.jsx
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useAdminStore } from "./AdminStore";

const KEY = "simba_auth_v1";
const AuthCtx = createContext(null);

function readAuth() {
  try {
    const raw = localStorage.getItem(KEY) || sessionStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readAuth());
  const { setRole } = useAdminStore();

  useEffect(() => {
    if (user?.role) setRole(user.role);
  }, [user, setRole]);

  const login = async ({ username, password, remember }) => {
    const accounts = {
      admin: { password: "admin123", role: "Admin" },
      gudang: { password: "gudang123", role: "Gudang" },
      viewer: { password: "viewer123", role: "Viewer" },
    };
    const key = String(username || "").toLowerCase();
    const acc = accounts[key];
    if (!acc || password !== acc.password)
      throw new Error("Username atau password salah.");

    const u = {
      username,
      role: acc.role,
      token: `mock-${Math.random().toString(36).slice(2)}`,
    };
    setUser(u);
    const json = JSON.stringify(u);
    if (remember) {
      localStorage.setItem(KEY, json);
      sessionStorage.removeItem(KEY);
    } else {
      sessionStorage.setItem(KEY, json);
      localStorage.removeItem(KEY);
    }
    setRole(acc.role);
    return u;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(KEY);
    sessionStorage.removeItem(KEY);
  };

  const value = useMemo(
    () => ({ user, login, logout, isAuthenticated: !!user }),
    [user]
  );
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}
