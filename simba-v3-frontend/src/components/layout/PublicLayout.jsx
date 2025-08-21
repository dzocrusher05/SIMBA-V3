// src/components/layout/PublicLayout.jsx
import { Outlet, Link, NavLink } from "react-router-dom";

export default function PublicLayout() {
  const isMock = (import.meta.env.VITE_USE_MOCK ?? "1").toString() === "1";
  return (
    <div className="min-h-screen bg-bone text-graphite font-sans antialiased">
      <header className="sticky top-0 z-50 border-b border-border bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <img src="/logo.png" alt="SIMBA" className="h-7" />
            <span className="font-semibold tracking-tight">SIMBA V3</span>
          </Link>
          <nav className="flex items-center gap-5 text-sm">
            <NavItem to="/peminjaman">Peminjaman BMN</NavItem>
            <NavItem to="/permintaan">Permintaan Persediaan</NavItem>
            <NavItem to="/tiket">Lacak Tiket</NavItem>
          </nav>
        </div>
        {isMock && (
          <div className="text-xs text-yellow-800 bg-yellow-50 border-t border-yellow-200 text-center py-2">
            MOCK API Mode — backend belum aktif. Notifikasi WA tidak benar-benar
            dikirim.
          </div>
        )}
      </header>

      <main className="max-w-7xl mx-auto px-4 pt-6 pb-12">
        <Outlet />
      </main>

      <footer className="border-t border-border py-6 text-center text-sm text-muted">
        © {new Date().getFullYear()} SIMBA V3
      </footer>
    </div>
  );
}

function NavItem({ to, children }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `px-2 py-1 rounded-lg hover:bg-gray-100 ${
          isActive ? "bg-gray-100 font-medium" : ""
        }`
      }
    >
      {children}
    </NavLink>
  );
}
