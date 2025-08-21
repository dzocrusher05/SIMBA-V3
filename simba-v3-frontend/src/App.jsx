// src/App.jsx
import { RouterProvider } from "react-router-dom";
import { router } from "./routes/AppRoutes";
import { ToastProvider } from "./context/ToastProvider";
import { AdminStoreProvider } from "./context/AdminStore";
import { AuthProvider } from "./context/AuthProvider";
import AppErrorBoundary from "./components/system/AppErrorBoundary";

export default function App() {
  return (
    <ToastProvider>
      <AdminStoreProvider>
        <AuthProvider>
          <div className="min-h-screen bg-gray-50 text-ink">
            <AppErrorBoundary>
              <RouterProvider router={router} />
            </AppErrorBoundary>
          </div>
        </AuthProvider>
      </AdminStoreProvider>
    </ToastProvider>
  );
}
