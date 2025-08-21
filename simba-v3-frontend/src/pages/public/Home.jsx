// src/pages/public/Home.jsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";

export default function Home() {
  const [code, setCode] = useState("");
  const navigate = useNavigate();

  const goTrack = (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    navigate(`/tiket/${code.trim()}`);
  };

  return (
    <div className="space-y-8">
      <section className="text-center">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
          SIMBA V3
        </h1>
        <p className="text-sm text-muted mt-2">
          Sistem Informasi Manajemen BMN & Persediaan — Peminjaman BMN &
          Permintaan Persediaan dalam satu tempat.
        </p>
      </section>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="p-6">
          <h2 className="text-lg font-semibold">Peminjaman BMN</h2>
          <p className="text-sm text-muted mt-1">
            Ajukan peminjaman barang milik negara (BMN) dengan mudah.
          </p>
          <Link to="/peminjaman">
            <Button className="mt-4">Mulai Peminjaman</Button>
          </Link>
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-semibold">Permintaan Persediaan</h2>
          <p className="text-sm text-muted mt-1">
            Ajukan permintaan kebutuhan persediaan harian.
          </p>
          <Link to="/permintaan">
            <Button className="mt-4">Ajukan Permintaan</Button>
          </Link>
        </Card>
      </div>

      <Card className="p-6">
        <h2 className="text-lg font-semibold">Lacak Tiket</h2>
        <p className="text-sm text-muted mt-1">
          Masukkan kode tiket untuk melihat status terbaru.
        </p>
        <form
          onSubmit={goTrack}
          className="mt-3 flex flex-col sm:flex-row gap-2"
        >
          <Input
            placeholder="Contoh: SIMBA-ABC123"
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
          <Button type="submit">Lacak</Button>
        </form>
        <div className="text-xs text-muted mt-2">
          Atau buka halaman{" "}
          <Link to="/tiket" className="underline">
            Lacak Tiket
          </Link>
          .
        </div>
      </Card>
    </div>
  );
}
