// src/routes/AppRoutes.jsx
import { createBrowserRouter } from "react-router-dom";

// Layouts
import PublicLayout from "../components/layout/PublicLayout";
import AdminLayout from "../components/layout/AdminLayout";
import RequireAuth from "../components/system/RequireAuth";

// Halaman publik
import Peminjaman from "../pages/public/Peminjaman";
import Permintaan from "../pages/public/Permintaan";
import TiketDetail from "../pages/public/TiketDetail";
import Login from "../pages/auth/Login";

// Halaman admin
import Dashboard from "../pages/admin/Dashboard";
import AsetData from "../pages/admin/AsetData";
import AsetPeminjaman from "../pages/admin/AsetPeminjaman";
import PersediaanData from "../pages/admin/PersediaanData";
import PersediaanPermintaan from "../pages/admin/PersediaanPermintaan";
import TiketAdmin from "../pages/admin/TiketAdmin";
import Pengaturan from "../pages/admin/Pengaturan";

const NotFound = () => (
  <div className="p-8">
    <div className="text-2xl font-semibold mb-2">404</div>
    <div className="text-sm text-muted">Halaman tidak ditemukan.</div>
  </div>
);

export const router = createBrowserRouter([
  {
    path: "/",
    element: <PublicLayout />,
    errorElement: <NotFound />,
    children: [
      { index: true, element: <Peminjaman /> },
      { path: "peminjaman", element: <Peminjaman /> },
      { path: "permintaan", element: <Permintaan /> },
      { path: "tiket/:code", element: <TiketDetail /> },
      { path: "login", element: <Login /> },
      { path: "*", element: <NotFound /> },
    ],
  },
  {
    path: "/admin",
    element: (
      <RequireAuth>
        <AdminLayout />
      </RequireAuth>
    ),
    errorElement: <NotFound />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: "dashboard", element: <Dashboard /> },
      { path: "aset", element: <AsetData /> },
      { path: "peminjaman", element: <AsetPeminjaman /> },
      { path: "persediaan", element: <PersediaanData /> },
      { path: "persediaan/permintaan", element: <PersediaanPermintaan /> },
      { path: "tiket", element: <TiketAdmin /> },
      { path: "pengaturan", element: <Pengaturan /> },
      { path: "*", element: <NotFound /> },
    ],
  },
  { path: "*", element: <NotFound /> },
]);
