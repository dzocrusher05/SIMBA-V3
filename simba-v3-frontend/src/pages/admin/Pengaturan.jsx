// src/pages/admin/Pengaturan.jsx
import { useState } from "react";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import { useAdminStore } from "../../context/AdminStore";

export default function Pengaturan() {
  const [appName, setAppName] = useState("SIMBA V3");
  const [fonnteToken, setFonnteToken] = useState("");
  const { role, setRole, ROLES } = useAdminStore();

  const saveBrand = () => {
    alert("Nama aplikasi disimpan (mock).");
  };
  const saveFonnte = () => {
    alert("FONNTE_TOKEN disimpan (mock).");
  };

  return (
    <div className="grid lg:grid-cols-2 gap-4">
      <Card className="p-4">
        <div className="font-semibold mb-2">Branding</div>
        <div className="space-y-2">
          <label className="text-sm">Nama Aplikasi</label>
          <Input value={appName} onChange={(e) => setAppName(e.target.value)} />
          <Button className="mt-2" onClick={saveBrand}>
            Simpan
          </Button>
        </div>
      </Card>

      <Card className="p-4">
        <div className="font-semibold mb-2">Integrasi WhatsApp (Fonnte)</div>
        <div className="space-y-2">
          <label className="text-sm">FONNTE_TOKEN</label>
          <Input
            value={fonnteToken}
            onChange={(e) => setFonnteToken(e.target.value)}
            placeholder="xxxxxxxx"
          />
          <Button className="mt-2" onClick={saveFonnte}>
            Simpan
          </Button>
        </div>
      </Card>

      <Card className="p-4 lg:col-span-2">
        <div className="font-semibold mb-2">Peran Pengguna (RBAC ringan)</div>
        <div className="flex items-center gap-3">
          <label className="text-sm">Peran saat ini</label>
          <select
            className="h-10 px-3 rounded-lg border bg-white text-sm"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <span className="text-xs text-muted">
            Memengaruhi tampilan menu/aksi (placeholder)
          </span>
        </div>
      </Card>
    </div>
  );
}
