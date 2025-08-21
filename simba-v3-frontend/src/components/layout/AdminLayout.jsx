// src/components/layout/AdminLayout.jsx
import { useEffect, useMemo, useState } from "react";
import {
  NavLink,
  Outlet,
  useLocation,
  Link,
  useNavigate,
} from "react-router-dom";
import { useAdminStore } from "../../context/AdminStore";
import { useAuth } from "../../context/AuthProvider";

function clsx(...a) {
  return a.filter(Boolean).join(" ");
}

const NAV_ITEMS = [
  { to: "/admin/dashboard", label: "Dashboard", key: "dashboard" },
  { to: "/admin/aset", label: "Data Aset", key: "aset" },
  { to: "/admin/peminjaman", label: "Peminjaman BMN", key: "peminjaman" },
  { to: "/admin/persediaan", label: "Data Persediaan", key: "persediaan" },
  {
    to: "/admin/persediaan/permintaan",
    label: "Permintaan Persediaan",
    key: "permintaan",
  },
  { to: "/admin/tiket", label: "Tiket", key: "tiket" },
  { to: "/admin/pengaturan", label: "Pengaturan", key: "pengaturan" },
];

function usePageTitle() {
  const { pathname } = useLocation();
  return useMemo(() => {
    if (pathname === "/admin" || pathname === "/admin/") return "Dashboard";
    const found = NAV_ITEMS.find((n) => pathname.startsWith(n.to));
    return found?.label ?? "Admin";
  }, [pathname]);
}

function Breadcrumbs() {
  const { pathname } = useLocation();
  const segs = pathname.replace(/^\/+|\/+$/g, "").split("/");
  const crumbs = [];
  let acc = "";
  segs.forEach((s) => {
    acc += `/${s}`;
    crumbs.push({ to: acc, label: s.charAt(0).toUpperCase() + s.slice(1) });
  });
  return (
    <nav className="text-xs text-muted">
      <ol className="flex items-center gap-1 flex-wrap">
        <li>
          <Link to="/" className="hover:text-ink">
            Home
          </Link>
        </li>
        {crumbs.map((c, i) => (
          <li key={c.to} className="flex items-center gap-1">
            <span>/</span>
            {i === crumbs.length - 1 ? (
              <span className="text-ink">{c.label}</span>
            ) : (
              <Link to={c.to} className="hover:text-ink">
                {c.label}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export default function AdminLayout() {
  const title = usePageTitle();
  const { role, setRole, counts, ROLES } = useAdminStore();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(
    () => localStorage.getItem("simba_admin_drawer_open") === "1"
  );

  useEffect(() => {
    localStorage.setItem("simba_admin_drawer_open", open ? "1" : "0");
  }, [open]);

  const doLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-gray-50 text-ink">
      {/* TOPBAR */}
      <header className="sticky top-0 z-30 border-b bg-white/90 backdrop-blur">
        <div className="h-14 max-w-7xl mx-auto px-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              className="md:hidden h-9 w-9 inline-flex items-center justify-center rounded-lg border hover:bg-gray-50"
              onClick={() => setOpen(true)}
              aria-label="Buka menu"
            >
              ☰
            </button>
            <Link to="/admin" className="font-semibold tracking-tight">
              SIMBA Admin
            </Link>
            <span className="hidden md:inline text-muted">/</span>
            <span className="hidden md:inline text-sm text-muted">{title}</span>
          </div>
          <div className="flex items-center gap-2">
            {/* User pill */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg border bg-white">
              <div className="size-6 rounded-full bg-gray-200" />
              <div className="text-sm">{user?.username || "User"}</div>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-gray-100 border">
                {role}
              </span>
            </div>
            {/* Role switch (bisa dibatasi hanya Admin jika perlu) */}
            <select
              className="h-9 px-3 rounded-lg border text-sm bg-white"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              title="Peran"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <button
              className="h-9 px-3 rounded-lg border text-sm hover:bg-gray-50"
              onClick={doLogout}
            >
              Keluar
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-3">
        <div className="grid grid-cols-12 gap-4 py-4">
          {/* SIDEBAR (desktop) */}
          <aside className="hidden md:block md:col-span-3 lg:col-span-2">
            <Sidebar counts={counts} />
          </aside>

          {/* MAIN */}
          <main className="col-span-12 md:col-span-9 lg:col-span-10">
            <div className="mb-3">
              <Breadcrumbs />
            </div>
            <div className="min-h-[60vh]">
              <Outlet />
            </div>
          </main>
        </div>
      </div>

      {/* MOBILE DRAWER */}
      {open && (
        <>
          <div
            className="fixed inset-0 bg-black/30 z-40"
            onClick={() => setOpen(false)}
          />
          <div className="fixed top-0 left-0 bottom-0 w-[280px] bg-white border-r z-50 p-3">
            <div className="flex items-center justify-between mb-3">
              <div className="font-semibold">Menu Admin</div>
              <button
                className="h-8 w-8 rounded-lg border text-sm"
                onClick={() => setOpen(false)}
                aria-label="Tutup menu"
              >
                ✕
              </button>
            </div>
            <Sidebar counts={counts} onLinkClick={() => setOpen(false)} />
            <button
              className="mt-3 w-full h-10 rounded-lg border text-sm hover:bg-gray-50"
              onClick={doLogout}
            >
              Keluar
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function Sidebar({ onLinkClick, counts }) {
  const items = NAV_ITEMS;
  return (
    <div className="border rounded-2xl p-2 bg-white">
      <nav className="flex flex-col gap-1">
        {items.map((item) => {
          const badge = (() => {
            if (item.key === "permintaan") return counts.permintaanBaru || 0;
            if (item.key === "peminjaman") return counts.peminjamanAktif || 0;
            if (item.key === "persediaan") return counts.persediaanHabis || 0;
            return 0;
          })();
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onLinkClick}
              className={({ isActive }) =>
                [
                  "h-10 px-3 rounded-xl inline-flex items-center justify-between border text-sm transition-colors",
                  isActive
                    ? "bg-gray-900 text-white border-gray-900"
                    : "bg-white border-transparent hover:bg-gray-100",
                ].join(" ")
              }
            >
              <span>{item.label}</span>
              <div className="flex items-center gap-2">
                {badge > 0 && (
                  <span className="min-w-[20px] h-5 px-1 rounded-full text-[11px] inline-flex items-center justify-center bg-emerald-600 text-white">
                    {badge}
                  </span>
                )}
                <span className="ml-1 block w-2 h-2 rounded-full bg-gray-300" />
              </div>
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-3 border-t pt-3">
        <Link
          to="/"
          className="h-10 px-3 rounded-xl inline-flex items-center justify-center w-full border hover:bg-gray-50 text-sm"
        >
          Keluar ke Situs Publik
        </Link>
      </div>
    </div>
  );
}
