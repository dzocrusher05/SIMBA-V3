// src/pages/admin/PersediaanPermintaan.jsx
import { useEffect, useState } from "react";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import { useAdminStore } from "../../context/AdminStore";

export default function PersediaanPermintaan() {
  const { setCounts } = useAdminStore();
  const [rows, setRows] = useState([]);
  const [selected, setSelected] = useState({});

  useEffect(() => {
    const data = [
      {
        id: 1,
        ticket: "SIMBA-REQ321",
        pemohon: "Sari",
        item: "Kertas A4",
        qty: 2,
        status: "pengajuan",
      },
      {
        id: 2,
        ticket: "SIMBA-REQ654",
        pemohon: "Agus",
        item: "Pulpen Biru",
        qty: 10,
        status: "pengajuan",
      },
      {
        id: 3,
        ticket: "SIMBA-REQ777",
        pemohon: "Rina",
        item: "Staples",
        qty: 1,
        status: "disetujui",
      },
    ];
    setRows(data);
    const permintaanBaru = data.filter((x) => x.status === "pengajuan").length;
    setCounts((prev) => ({ ...prev, permintaanBaru }));
  }, [setCounts]);

  const toggle = (id) => setSelected((s) => ({ ...s, [id]: !s[id] }));
  const clearSel = () => setSelected({});

  const bulkApprove = () => {
    setRows((prev) =>
      prev.map((r) =>
        selected[r.id] && r.status === "pengajuan"
          ? { ...r, status: "disetujui" }
          : r
      )
    );
    clearSel();
    setCounts((prev) => ({
      ...prev,
      permintaanBaru: Math.max(
        0,
        prev.permintaanBaru - Object.values(selected).filter(Boolean).length
      ),
    }));
  };

  const bulkFulfill = () => {
    setRows((prev) =>
      prev.map((r) => (selected[r.id] ? { ...r, status: "dipenuhi" } : r))
    );
    clearSel();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Permintaan Persediaan</h1>
        <div className="flex gap-2">
          <Button onClick={bulkApprove}>Approve</Button>
          <Button onClick={bulkFulfill}>Penuhi</Button>
        </div>
      </div>

      <Card className="p-0 overflow-x-auto">
        <table className="min-w-[640px] w-full text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3 w-10"></th>
              <th className="p-3 text-left">Tiket</th>
              <th className="p-3 text-left">Pemohon</th>
              <th className="p-3 text-left">Item</th>
              <th className="p-3 text-left">Qty</th>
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
                <td className="p-3">{r.item}</td>
                <td className="p-3">{r.qty}</td>
                <td className="p-3">
                  <span
                    className={
                      r.status === "pengajuan"
                        ? "px-2 py-1 rounded bg-orange-100 text-orange-700"
                        : r.status === "disetujui"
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
                <td colSpan={6} className="p-6 text-center text-muted">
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
