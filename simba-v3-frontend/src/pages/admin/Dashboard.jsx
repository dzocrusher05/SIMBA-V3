// src/pages/admin/Dashboard.jsx
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Table from "../../components/ui/Table";
import { useAdminStore } from "../../context/AdminStore";

export default function Dashboard() {
  const { counts, setCounts } = useAdminStore();
  const [assets, setAssets] = useState([]);
  const [borrows, setBorrows] = useState([]);
  const [supplies, setSupplies] = useState([]);
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    // Mock: ganti dengan API
    const _assets = [
      {
        id: 1,
        kode: "0301010101",
        nup: "0001",
        nama: "Laptop HP 14",
        merek: "HP",
        status: "tersedia",
      },
      {
        id: 2,
        kode: "0301010102",
        nup: "0002",
        nama: "Laptop Lenovo 13",
        merek: "Lenovo",
        status: "dipinjam",
      },
      {
        id: 3,
        kode: "0301010103",
        nup: "0003",
        nama: "Proyektor Epson X1",
        merek: "Epson",
        status: "tersedia",
      },
      {
        id: 4,
        kode: "0301010104",
        nup: "0004",
        nama: "Camera Canon",
        merek: "Canon",
        status: "dipinjam",
      },
    ];
    const _borrows = [
      {
        ticket: "SIMBA-A1",
        pemohon: "Rina",
        aset: "Laptop Lenovo 13",
        tgl_pinjam: "2025-08-19",
        rencana_kembali: "2025-08-22",
        status: "dipinjam",
      },
      {
        ticket: "SIMBA-A2",
        pemohon: "Doni",
        aset: "Camera Canon",
        tgl_pinjam: "2025-08-18",
        rencana_kembali: "2025-08-21",
        status: "dipinjam",
      },
      {
        ticket: "SIMBA-A3",
        pemohon: "Sita",
        aset: "Proyektor Epson X1",
        tgl_pinjam: "2025-08-20",
        rencana_kembali: "2025-08-20",
        status: "pengajuan",
      },
    ];
    const _supplies = [
      { id: 11, kode: "170101", nama: "Kertas A4", stok: 12, min: 10 },
      { id: 12, kode: "170102", nama: "Pulpen Biru", stok: 5, min: 20 },
      { id: 13, kode: "170103", nama: "Staples", stok: 50, min: 10 },
    ];
    const _reqs = [
      {
        ticket: "SIMBA-R1",
        pemohon: "Agus",
        item: "Pulpen Biru",
        qty: 10,
        status: "pengajuan",
      },
      {
        ticket: "SIMBA-R2",
        pemohon: "Sari",
        item: "Kertas A4",
        qty: 2,
        status: "disetujui",
      },
    ];

    setAssets(_assets);
    setBorrows(_borrows);
    setSupplies(_supplies);
    setRequests(_reqs);

    // update badge
    const peminjamanAktif = _borrows.filter(
      (b) => b.status === "dipinjam"
    ).length;
    const permintaanBaru = _reqs.filter((r) => r.status === "pengajuan").length;
    const persediaanHabis = _supplies.filter(
      (s) => s.stok <= (s.min ?? 0)
    ).length;
    setCounts((prev) => ({
      ...prev,
      peminjamanAktif,
      permintaanBaru,
      persediaanHabis,
    }));
  }, [setCounts]);

  const kpi = useMemo(() => {
    const totalAset = assets.length;
    const sedangDipinjam = borrows.filter(
      (b) => b.status === "dipinjam"
    ).length;
    const permintaanBaru = requests.filter(
      (r) => r.status === "pengajuan"
    ).length;
    const hampirHabis = supplies.filter((s) => s.stok <= (s.min ?? 0)).length;
    return { totalAset, sedangDipinjam, permintaanBaru, hampirHabis };
  }, [assets, borrows, requests, supplies]);

  const monthly = useMemo(() => {
    const base = [
      { bulan: "Maret", pinjam: 8, permintaan: 14 },
      { bulan: "April", pinjam: 11, permintaan: 9 },
      { bulan: "Mei", pinjam: 13, permintaan: 12 },
      { bulan: "Juni", pinjam: 7, permintaan: 10 },
      { bulan: "Juli", pinjam: 15, permintaan: 18 },
      { bulan: "Agustus", pinjam: 12, permintaan: 16 },
    ];
    const max = Math.max(...base.flatMap((b) => [b.pinjam, b.permintaan]), 1);
    return base.map((b) => ({
      ...b,
      pinjamH: (b.pinjam / max) * 120,
      permintaanH: (b.permintaan / max) * 120,
    }));
  }, []);

  const latestBorrowCols = [
    { key: "ticket", title: "Tiket", dataIndex: "ticket" },
    { key: "pemohon", title: "Pemohon", dataIndex: "pemohon" },
    { key: "aset", title: "Aset", dataIndex: "aset" },
    { key: "tgl_pinjam", title: "Pinjam", dataIndex: "tgl_pinjam" },
    { key: "rencana_kembali", title: "Kembali", dataIndex: "rencana_kembali" },
    { key: "status", title: "Status", dataIndex: "status" },
  ];

  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Aset" value={kpi.totalAset} to="/admin/aset" />
        <StatCard
          title="Sedang Dipinjam"
          value={kpi.sedangDipinjam}
          to="/admin/peminjaman"
        />
        <StatCard
          title="Permintaan Baru"
          value={kpi.permintaanBaru}
          to="/admin/persediaan/permintaan"
        />
        <StatCard
          title="Persediaan Hampir Habis"
          value={kpi.hampirHabis}
          to="/admin/persediaan"
        />
      </div>

      <Card className="p-4">
        <div className="flex items-center justify-between">
          <div className="font-semibold">Tren 6 Bulan</div>
          <div className="text-xs text-muted">Peminjaman vs Permintaan</div>
        </div>
        <div className="mt-3 grid grid-cols-6 gap-3 items-end h-44">
          {monthly.map((m) => (
            <div key={m.bulan} className="flex flex-col items-center gap-1">
              <div
                className="w-6 bg-blue-600/80 rounded-t"
                style={{ height: m.pinjamH }}
                title={`Peminjaman: ${m.pinjam}`}
              />
              <div
                className="w-6 bg-emerald-500/80 rounded-t"
                style={{ height: m.permintaanH }}
                title={`Permintaan: ${m.permintaan}`}
              />
              <div className="text-[11px] text-center mt-1">
                {m.bulan.slice(0, 3)}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-2 flex gap-4 text-xs">
          <span className="inline-flex items-center gap-1">
            <i className="w-3 h-3 bg-blue-600/80 inline-block rounded-sm" />{" "}
            Peminjaman
          </span>
          <span className="inline-flex items-center gap-1">
            <i className="w-3 h-3 bg-emerald-500/80 inline-block rounded-sm" />{" "}
            Permintaan
          </span>
        </div>
      </Card>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="font-semibold">Peminjaman Terbaru</div>
            <Link to="/admin/peminjaman">
              <Button size="sm" variant="secondary">
                Lihat Semua
              </Button>
            </Link>
          </div>
          <Table columns={latestBorrowCols} data={borrows.slice(0, 5)} />
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="font-semibold">Permintaan Persediaan Terbaru</div>
            <Link to="/admin/persediaan/permintaan">
              <Button size="sm" variant="secondary">
                Lihat Semua
              </Button>
            </Link>
          </div>
          <ul className="space-y-2 text-sm">
            {requests.slice(0, 6).map((r) => (
              <li
                key={r.ticket}
                className="border rounded-lg p-3 bg-white flex items-center justify-between"
              >
                <div>
                  <div className="font-medium">
                    {r.item}{" "}
                    <span className="text-xs text-muted">x{r.qty}</span>
                  </div>
                  <div className="text-xs text-muted">
                    {r.ticket} • {r.pemohon}
                  </div>
                </div>
                <span className="text-xs px-2 py-1 rounded bg-orange-100 text-orange-700 capitalize">
                  {r.status}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ title, value, to }) {
  return (
    <Card className="p-4">
      <div className="text-sm text-muted">{title}</div>
      <div className="text-2xl font-bold mt-1">{value}</div>
      {to && (
        <div className="mt-3">
          <Link to={to}>
            <Button size="sm" variant="secondary">
              Kelola
            </Button>
          </Link>
        </div>
      )}
    </Card>
  );
}
