// src/context/AdminStore.jsx
import { createContext, useContext, useEffect, useMemo, useState } from "react";

const KEY_ROLE = "simba_admin_role_v1";
const KEY_COUNTS = "simba_admin_counts_v1";
const ROLES = ["Admin", "Gudang", "Viewer"];

const AdminStoreCtx = createContext(null);

export function AdminStoreProvider({ children }) {
  const [role, setRoleState] = useState(
    () => localStorage.getItem(KEY_ROLE) || "Admin"
  );
  const [counts, setCounts] = useState(() => {
    try {
      return (
        JSON.parse(localStorage.getItem(KEY_COUNTS)) || {
          permintaanBaru: 0,
          peminjamanAktif: 0,
          persediaanHabis: 0,
        }
      );
    } catch {
      return { permintaanBaru: 0, peminjamanAktif: 0, persediaanHabis: 0 };
    }
  });

  useEffect(() => localStorage.setItem(KEY_ROLE, role), [role]);
  useEffect(
    () => localStorage.setItem(KEY_COUNTS, JSON.stringify(counts)),
    [counts]
  );

  const setRole = (r) => {
    if (ROLES.includes(r)) setRoleState(r);
  };
  const refreshCounts = async () => {
    // TODO: ganti dengan fetch ke backend
    // mock ringan agar terlihat "hidup"
    setCounts((prev) => ({ ...prev }));
  };

  const api = useMemo(
    () => ({
      role,
      setRole,
      counts,
      setCounts,
      refreshCounts,
      ROLES,
    }),
    [role, counts]
  );

  return (
    <AdminStoreCtx.Provider value={api}>{children}</AdminStoreCtx.Provider>
  );
}

export function useAdminStore() {
  const ctx = useContext(AdminStoreCtx);
  if (!ctx)
    throw new Error("useAdminStore must be used within <AdminStoreProvider>");
  return ctx;
}
