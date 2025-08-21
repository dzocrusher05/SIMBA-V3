// src/pages/admin/AsetData.jsx
import { useEffect, useMemo, useRef, useState } from "react";
import Card from "../../components/ui/Card";
import Table from "../../components/ui/Table";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import { useToast } from "../../context/ToastProvider";

export default function AsetData() {
  const toast = useToast();
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("nama"); // 'nama' | 'kode' | 'status'
  const fileRef = useRef(null);
  const pageSize = 10;
  const [page, setPage] = useState(1);

  const columns = [
    { key: "kode", title: "Kode BMN", dataIndex: "kode" },
    { key: "nup", title: "NUP", dataIndex: "nup" },
    { key: "nama", title: "Nama", dataIndex: "nama" },
    { key: "merek", title: "Merek", dataIndex: "merek" },
    { key: "status", title: "Status", dataIndex: "status" },
  ];

  useEffect(() => {
    const data = [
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
      {
        id: 5,
        kode: "0301010105",
        nup: "0005",
        nama: "Monitor Dell 24",
        merek: "Dell",
        status: "tersedia",
      },
      {
        id: 6,
        kode: "0301010106",
        nup: "0006",
        nama: "Speaker Logitech",
        merek: "Logitech",
        status: "tersedia",
      },
      {
        id: 7,
        kode: "0301010107",
        nup: "0007",
        nama: "Tripod Weifeng",
        merek: "Weifeng",
        status: "tersedia",
      },
      {
        id: 8,
        kode: "0301010108",
        nup: "0008",
        nama: "Router Mikrotik",
        merek: "Mikrotik",
        status: "tersedia",
      },
      {
        id: 9,
        kode: "0301010109",
        nup: "0009",
        nama: "Switch TP-Link",
        merek: "TP-Link",
        status: "dipinjam",
      },
      {
        id: 10,
        kode: "0301010110",
        nup: "0010",
        nama: "UPS APC",
        merek: "APC",
        status: "tersedia",
      },
      {
        id: 11,
        kode: "0301010111",
        nup: "0011",
        nama: "Printer HP 1102",
        merek: "HP",
        status: "tersedia",
      },
      {
        id: 12,
        kode: "0301010112",
        nup: "0012",
        nama: "Scanner Canon",
        merek: "Canon",
        status: "tersedia",
      },
    ];
    setRows(data);
  }, []);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    let list = rows;
    if (s) {
      list = list.filter(
        (r) =>
          r.nama.toLowerCase().includes(s) ||
          (r.merek || "").toLowerCase().includes(s) ||
          r.kode.toLowerCase().includes(s) ||
          (r.nup || "").toLowerCase().includes(s)
      );
    }
    switch (sort) {
      case "kode":
        list = [...list].sort((a, b) => a.kode.localeCompare(b.kode));
        break;
      case "status":
        list = [...list].sort((a, b) => a.status.localeCompare(b.status));
        break;
      default:
        list = [...list].sort((a, b) => a.nama.localeCompare(b.nama));
    }
    return list;
  }, [rows, q, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageData = useMemo(() => {
    const from = (page - 1) * pageSize;
    return filtered.slice(from, from + pageSize);
  }, [filtered, page]);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [totalPages, page]);

  // --- Export / Import helpers ---
  const exportXLSX = async () => {
    const data = filtered.map(({ id, ...r }) => r);
    try {
      const XLSX = await import("xlsx").then((m) => m.default || m);
      const ws = XLSX.utils.json_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Aset");
      const out = XLSX.write(wb, { bookType: "xlsx", type: "array" });
      const blob = new Blob([out], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "data-aset.xlsx";
      a.click();
      toast.push({ title: "Export berhasil", variant: "success" });
    } catch {
      // fallback CSV
      const headers = ["kode", "nup", "nama", "merek", "status"];
      const csv = [
        headers.join(","),
        ...data.map((r) =>
          headers
            .map((h) => `"${String(r[h] ?? "").replace(/"/g, '""')}"`)
            .join(",")
        ),
      ].join("\r\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "data-aset.csv";
      a.click();
      toast.push({
        title: "Export CSV (fallback)",
        variant: "warning",
        description: "Paket xlsx belum terpasang",
      });
    }
  };

  const importXLSX = async (file) => {
    if (!file) return;
    const ext = file.name.toLowerCase().split(".").pop();
    try {
      if (ext === "xlsx" || ext === "xls") {
        const XLSX = await import("xlsx").then((m) => m.default || m);
        const buf = await file.arrayBuffer();
        const wb = XLSX.read(buf);
        const ws = wb.Sheets[wb.SheetNames[0]];
        const json = XLSX.utils.sheet_to_json(ws);
        // normalisasi minimal kolom
        const mapped = json.map((r, i) => ({
          id: rows.length + i + 1,
          kode: r.kode || r["Kode"] || "",
          nup: r.nup || r["NUP"] || "",
          nama: r.nama || r["Nama"] || "",
          merek: r.merek || r["Merek"] || "",
          status: r.status || r["Status"] || "tersedia",
        }));
        setRows((prev) => [...prev, ...mapped]);
        toast.push({ title: "Import XLSX sukses", variant: "success" });
      } else {
        // CSV fallback
        const text = await file.text();
        const lines = text.split(/\r?\n/).filter(Boolean);
        const headers = lines[0].split(",").map((h) => h.replace(/^"|"$/g, ""));
        const idx = (k) => headers.findIndex((h) => h.toLowerCase() === k);
        const out = lines.slice(1).map((line, i) => {
          const cols =
            line
              .match(/("([^"]|"")*"|[^,]+)/g)
              ?.map((c) => c.replace(/^"|"$/g, "").replace(/""/g, '"')) || [];
          return {
            id: rows.length + i + 1,
            kode: cols[idx("kode")] || "",
            nup: cols[idx("nup")] || "",
            nama: cols[idx("nama")] || "",
            merek: cols[idx("merek")] || "",
            status: cols[idx("status")] || "tersedia",
          };
        });
        setRows((prev) => [...prev, ...out]);
        toast.push({ title: "Import CSV sukses", variant: "success" });
      }
    } catch (e) {
      toast.push({
        title: "Import gagal",
        description: e?.message || "Format tidak dikenali",
        variant: "error",
      });
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  // --- Aksi cepat dummy ---
  const detail = (r) =>
    alert(`Detail:\n${r.kode} / NUP ${r.nup}\n${r.nama} • ${r.merek}`);
  const ubah = (r) => alert(`Ubah (mock): ${r.nama}`);
  const riwayat = (r) => alert(`Riwayat (mock): ${r.nama}`);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Data Aset</h1>
        <div className="flex gap-2">
          <input
            ref={fileRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            className="hidden"
            onChange={(e) => importXLSX(e.target.files?.[0])}
          />
          <Button onClick={() => fileRef.current?.click()}>
            Import Excel/CSV
          </Button>
          <Button onClick={exportXLSX}>Export</Button>
          <Button onClick={() => alert("Tambah Aset (mock)")}>Tambah</Button>
        </div>
      </div>

      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between mb-3">
          <div className="flex items-center gap-2">
            <Input
              placeholder="Cari nama/kode/NUP"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted">Sortir:</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="h-10 px-3 rounded-lg border border-border bg-white"
            >
              <option value="nama">Nama</option>
              <option value="kode">Kode</option>
              <option value="status">Status</option>
            </select>
          </div>
        </div>

        <Table columns={columns} data={pageData} />

        {/* Aksi cepat (klik baris) */}
        <div className="mt-3 text-xs text-muted">
          Tips: klik baris di tabel untuk membuka aksi cepat.
        </div>
        <div className="mt-2 grid sm:grid-cols-3 gap-2">
          {pageData.map((r) => (
            <div
              key={r.id}
              className="border rounded-xl p-3 bg-white flex items-center justify-between"
            >
              <div className="text-sm">
                <div className="font-medium">
                  {r.nama}{" "}
                  <span className="text-xs text-muted">• {r.merek}</span>
                </div>
                <div className="text-xs text-muted">
                  {r.kode} • NUP {r.nup}
                </div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" onClick={() => detail(r)}>
                  Detail
                </Button>
                <Button size="sm" variant="secondary" onClick={() => ubah(r)}>
                  Ubah
                </Button>
                <Button size="sm" onClick={() => riwayat(r)}>
                  Riwayat
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        <div className="mt-4 flex items-center justify-between text-sm">
          <div className="text-muted">
            Menampilkan {(page - 1) * pageSize + 1} -{" "}
            {Math.min(page * pageSize, filtered.length)} dari {filtered.length}{" "}
            data
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Sebelumnya
            </Button>
            <div>
              Hal {page} / {totalPages}
            </div>
            <Button
              variant="secondary"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Berikutnya
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
