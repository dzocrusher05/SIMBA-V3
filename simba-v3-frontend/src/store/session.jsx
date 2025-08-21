import { create } from "zustand";
import { Navigate, useLocation } from "react-router-dom";

export const useSession = create((set) => ({
  token: null,
  role: null, // 'AdminUtama' | 'AdminBMN' | 'AdminPersediaan' | 'Petugas'
  setSession: (payload) => set(payload),
  clear: () => set({ token: null, role: null }),
}));

export function RequireRole({ roles, children }) {
  const { token, role } = useSession();
  const location = useLocation();
  if (!token || !roles.includes(role)) {
    return <Navigate to="/" replace state={{ from: location }} />;
  }
  return children;
}
