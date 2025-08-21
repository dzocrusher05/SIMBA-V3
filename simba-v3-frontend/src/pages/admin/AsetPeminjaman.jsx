// src/pages/admin/AsetPeminjaman.jsx
import { useEffect, useState } from "react";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import { useAdminStore } from "../../context/AdminStore";

export default function AsetPeminjaman() {
  const { setCounts } = useAdminStore();
  const [rows, setRows] = useState([]);
  const [selected, setSelected] = useState({});

  useEffect(() => {
    const data = [
      {
        id: 1,
        ticket: "SIMBA-A1",
        pemohon: "Rina",
        aset: "Laptop Lenovo 13",
        tgl_pinjam: "2025-08-19",
        rencana: "2025-08-22",
        status: "dipinjam",
      },
      {
        id: 2,
        ticket: "SIMBA-A2",
        pemohon: "Doni",
        aset: "Camera Canon",
        tgl_pinjam: "2025-08-18",
        rencana: "2025-08-21",
        status: "dipinjam",
      },
      {
        id: 3,
        ticket: "SIMBA-A3",
        pemohon: "Sita",
        aset: "Proyektor Epson X1",
        tgl_pinjam: "2025-08-20",
        rencana: "2025-08-20",
        status: "pengajuan",
      },
    ];
    setRows(data);
    const peminjamanAktif = data.filter((x) => x.status === "dipinjam").length;
    setCounts((prev) => ({ ...prev, peminjamanAktif }));
  }, [setCounts]);

  const toggle = (id) => setSelected((s) => ({ ...s, [id]: !s[id] }));
  const clearSel = () => setSelected({});

  const approve = () => {
    setRows((prev) =>
      prev.map((r) =>
        selected[r.id] && r.status === "pengajuan"
          ? { ...r, status: "dipinjam" }
          : r
      )
    );
    clearSel();
    setCounts((prev) => ({
      ...prev,
      peminjamanAktif:
        prev.peminjamanAktif + Object.values(selected).filter(Boolean).length,
    }));
  };
  const markReturned = () => {
    setRows((prev) =>
      prev.map((r) => (selected[r.id] ? { ...r, status: "selesai" } : r))
    );
    clearSel();
    setCounts((prev) => ({
      ...prev,
      peminjamanAktif: Math.max(
        0,
        prev.peminjamanAktif - Object.values(selected).filter(Boolean).length
      ),
    }));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Peminjaman BMN</h1>
        <div className="flex gap-2">
          <Button onClick={approve}>Setujui</Button>
          <Button onClick={markReturned}>Tandai Kembali</Button>
        </div>
      </div>

      <Card className="p-0 overflow-x-auto">
        <table className="min-w-[760px] w-full text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3 w-10"></th>
              <th className="p-3 text-left">Tiket</th>
              <th className="p-3 text-left">Pemohon</th>
              <th className="p-3 text-left">Aset</th>
              <th className="p-3 text-left">Tgl Pinjam</th>
              <th className="p-3 text-left">Rencana Kembali</th>
              <th className="p-3 text-left">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t">
                <td className="p-3">
                  <input
                    type="checkbox"
                    checked={!!selected[r.id]}
                    onChange={() => toggle(r.id)}
                  />
                </td>
                <td className="p-3">{r.ticket}</td>
                <td className="p-3">{r.pemohon}</td>
                <td className="p-3">{r.aset}</td>
                <td className="p-3">{r.tgl_pinjam}</td>
                <td className="p-3">{r.rencana}</td>
                <td className="p-3">
                  <span
                    className={
                      r.status === "pengajuan"
                        ? "px-2 py-1 rounded bg-orange-100 text-orange-700"
                        : r.status === "dipinjam"
                        ? "px-2 py-1 rounded bg-blue-100 text-blue-700"
                        : "px-2 py-1 rounded bg-emerald-100 text-emerald-700"
                    }
                  >
                    {r.status}
                  </span>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={7} className="p-6 text-center text-muted">
                  Belum ada data
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
