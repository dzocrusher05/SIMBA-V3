// src/pages/auth/Login.jsx
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Field from "../../components/ui/Field";
import { useAuth } from "../../context/AuthProvider";
import { useToast } from "../../context/ToastProvider";

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/admin";

  const [form, setForm] = useState({
    username: "",
    password: "",
    remember: true,
  });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const canSubmit = form.username && form.password && !loading;

  const submit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    setLoading(true);
    try {
      await login(form);
      toast.push({ title: "Berhasil masuk", variant: "success" });
      navigate(from, { replace: true });
    } catch (e2) {
      toast.push({
        title: "Gagal masuk",
        description: e2?.message || "Periksa kredensial",
        variant: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4">
      <Card className="w-[min(480px,100%)] p-6">
        <div className="text-center mb-4">
          <div className="text-2xl font-bold tracking-tight">Masuk Admin</div>
          <div className="text-sm text-muted mt-1">
            Gunakan kredensial untuk mengakses panel admin
          </div>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <Field label="Username">
            <Input
              autoFocus
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              placeholder="admin / gudang / viewer"
            />
          </Field>
          <Field label="Password">
            <div className="relative">
              <Input
                type={showPass ? "text" : "password"}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
              />
              <button
                type="button"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-sm text-muted hover:text-ink"
                onClick={() => setShowPass((s) => !s)}
              >
                {showPass ? "Sembunyikan" : "Lihat"}
              </button>
            </div>
          </Field>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.remember}
              onChange={(e) => setForm({ ...form, remember: e.target.checked })}
            />
            Remember me
          </label>

          <Button className="w-full" disabled={!canSubmit} type="submit">
            {loading ? "Memproses…" : "Masuk"}
          </Button>
        </form>

        <div className="mt-4 text-xs text-muted">
          Demo akun: <code>admin/admin123</code>, <code>gudang/gudang123</code>,{" "}
          <code>viewer/viewer123</code>
        </div>

        <div className="mt-3 text-xs">
          <Link to="/" className="text-ink hover:underline">
            ← Kembali ke Beranda
          </Link>
        </div>
      </Card>
    </div>
  );
}
