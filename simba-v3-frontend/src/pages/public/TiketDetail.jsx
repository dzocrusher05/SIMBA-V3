// src/pages/public/TiketDetail.jsx
import { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import { api } from "../../lib/api";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

// ---------- stepper ----------
function Stepper({ steps = [] }) {
  return (
    <div className="flex items-center gap-3 overflow-x-auto py-2">
      {steps.map((s, i) => (
        <div key={s.key} className="flex items-center gap-3">
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold
            ${
              s.done ? "bg-green-600 text-white" : "bg-gray-200 text-gray-600"
            }`}
          >
            {i + 1}
          </div>
          <div className="text-sm">{s.label}</div>
          {i < steps.length - 1 && <div className="w-10 h-[2px] bg-gray-300" />}
        </div>
      ))}
    </div>
  );
}

// ---------- helpers ----------
const fmtID = (iso) => {
  const d = iso ? new Date(iso) : new Date();
  return d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};
const monthNameOnly = (iso) => {
  const d = iso ? new Date(iso) : new Date();
  return d.toLocaleDateString("id-ID", { month: "long" });
};
const seqFromTicket = (code = "") => {
  let h = 0;
  for (let i = 0; i < code.length; i++) h = (h * 31 + code.charCodeAt(i)) >>> 0;
  return String(h % 1000000).padStart(6, "0"); // 6 digit deterministik
};
// ✅ Format nomor: 672845 / Bulan / 3digit-akhir
const buildNomorSurat = (ticket, createdAt) => {
  const bln = monthNameOnly(createdAt);
  const tail3 = seqFromTicket(ticket).slice(-3);
  return `672845/${bln}/${tail3}`;
};

// ---------- QR generator (untuk TIKET saja) ----------
async function generateQrDataURL(text, size = 160) {
  try {
    const mod = await import("qrcode"); // npm i qrcode
    const dataUrl = await mod.toDataURL(text, {
      width: size,
      margin: 1,
      errorCorrectionLevel: "M",
    });
    return dataUrl;
  } catch {
    return "";
  }
}

// ---------- ICS helpers (untuk peminjaman) ----------
function toICSDate(dateStr, endPlusDays = 0) {
  const [y, m, d] = (dateStr || "").split("-").map(Number);
  if (!y) return null;
  const dt = new Date(Date.UTC(y, (m || 1) - 1, (d || 1) + endPlusDays));
  const yyyy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(dt.getUTCDate()).padStart(2, "0");
  return `${yyyy}${mm}${dd}`;
}
function downloadICS({
  title,
  description,
  startDate,
  endDate,
  location,
  url,
  uid,
}) {
  const dtStart = toICSDate(startDate);
  const dtEnd = toICSDate(endDate, 1); // all-day end exclusive
  const stamp =
    new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//SIMBA V3//ID",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid || stamp + "@simba"}`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${dtStart}`,
    `DTEND;VALUE=DATE:${dtEnd}`,
    `SUMMARY:${(title || "Peminjaman BMN").replace(/\n/g, " ")}`,
    `DESCRIPTION:${(description || "").replace(/\n/g, " ")}`,
    `LOCATION:${(location || "-").replace(/\n/g, " ")}`,
    url ? `URL:${url}` : "",
    "END:VEVENT",
    "END:VCALENDAR",
  ]
    .filter(Boolean)
    .join("\r\n");
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${title || "Agenda"}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export default function TiketDetail() {
  const { code } = useParams();
  const [data, setData] = useState(null);
  const [type, setType] = useState(""); // 'borrow' | 'supply'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Link tiket + QR
  const ticketUrl = useMemo(() => {
    try {
      return `${window.location.origin}/tiket/${code}`;
    } catch {
      return `/tiket/${code}`;
    }
  }, [code]);
  const [qrUrl, setQrUrl] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      setError("");
      setData(null);
      setType("");
      setQrUrl("");
      try {
        const t = await api.getTicket(code);
        if (t.type === "borrow") {
          const res = await api.getBorrowByTicket(code);
          if (!alive) return;
          setType("borrow");
          setData(res);
        } else if (t.type === "supply") {
          const res = await api.getSupplyByTicket(code);
          if (!alive) return;
          setType("supply");
          setData(res);
        } else {
          throw new Error("Tiket tidak ditemukan");
        }
        const png = await generateQrDataURL(ticketUrl, 180); // QR hanya untuk tiket
        if (alive) setQrUrl(png);
      } catch (e) {
        if (alive) setError(e?.message || "Tiket tidak ditemukan");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [code, ticketUrl]);

  if (loading) return <div className="text-sm text-muted">Memuat tiket…</div>;
  if (error)
    return (
      <Card className="p-6">
        <div className="text-red-700">{error}</div>
        <Link to="/">
          <Button className="mt-3">Kembali</Button>
        </Link>
      </Card>
    );

  const isBorrow = type === "borrow";
  const headerTitle = isBorrow
    ? "Detail Peminjaman"
    : "Detail Permintaan Persediaan";

  // ---------------- PDF helpers ----------------
  const drawHeader = (doc, title, ticketCode, qrDataUrl) => {
    const w = doc.internal.pageSize.getWidth();
    const margin = 42;
    doc.setFillColor(32, 84, 197); // bar aksen
    doc.rect(0, 0, w, 42, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(14);
    doc.text(title, margin, 26);
    doc.setFontSize(11);
    doc.text(ticketCode, w - margin, 26, { align: "right" });
    doc.setTextColor(0, 0, 0);
    if (qrDataUrl) {
      doc.addImage(qrDataUrl, "PNG", w - margin - 96, 52, 96, 96);
    }
  };

  // PDF Tiket (dengan QR)
  const downloadTicketPdf = () => {
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const margin = 42;
    drawHeader(
      doc,
      `Tiket ${isBorrow ? "Peminjaman" : "Permintaan Persediaan"}`,
      data.ticket,
      qrUrl
    );
    let y = 42 + 28;

    // Ringkasan
    y += 12;
    doc.setFontSize(12);
    doc.text("Ringkasan", margin, y);
    y += 10;
    doc.setDrawColor(220);
    doc.line(margin, y, doc.internal.pageSize.getWidth() - margin, y);
    y += 12;

    const block = [];
    block.push(["Pemohon", data.pemohon || "-"]);
    block.push(["Fungsi", data.fungsi || "-"]);
    block.push(["WhatsApp", data.wa || "-"]);
    if (isBorrow) {
      block.push(["Keperluan", data.keperluan || "-"]);
      block.push(["Lokasi", data.lokasi || "-"]);
      block.push(["Tanggal", `${data.tgl_pinjam} → ${data.rencana_kembali}`]);
    } else {
      if (data.created_at) block.push(["Tanggal", fmtID(data.created_at)]);
      block.push(["Catatan", data.catatan || "-"]);
      block.push([
        "Nomor Surat",
        buildNomorSurat(data.ticket, data.created_at),
      ]);
    }

    autoTable(doc, {
      startY: y,
      theme: "plain",
      styles: {
        fontSize: 11,
        cellPadding: { top: 3, right: 6, bottom: 3, left: 0 },
      },
      columnStyles: {
        0: { cellWidth: 130, fontStyle: "bold" },
        1: { cellWidth: "auto" },
      },
      body: block,
      margin: { left: margin, right: margin },
    });
    y = doc.lastAutoTable.finalY + 10;

    // Tabel item
    doc.setFontSize(12);
    doc.text("Daftar Item", margin, y);
    y += 10;
    doc.setDrawColor(220);
    doc.line(margin, y, doc.internal.pageSize.getWidth() - margin, y);
    y += 8;

    if (isBorrow) {
      autoTable(doc, {
        startY: y,
        head: [["No", "Kode/NUP", "Nama & Merek"]],
        body: (data.assets || []).map((a, i) => [
          i + 1,
          `${a.kode_bmn}${a.nup ? `\nNUP ${a.nup}` : ""}`,
          `${a.nama}${a.merek ? ` • ${a.merek}` : ""}`,
        ]),
        styles: {
          fontSize: 10,
          cellPadding: 6,
          lineColor: 210,
          lineWidth: 0.8,
        },
        headStyles: {
          fillColor: [243, 247, 255],
          textColor: 20,
          lineColor: 210,
        },
        margin: { left: margin, right: margin },
      });
    } else {
      autoTable(doc, {
        startY: y,
        head: [["No", "Kode Barang", "Nama Barang", "Jumlah"]],
        body: (data.items || []).map((a, i) => [
          i + 1,
          a.kode_bmn || "-",
          a.nama || "-",
          a.qty || 0,
        ]),
        styles: {
          fontSize: 10,
          cellPadding: 6,
          lineColor: 210,
          lineWidth: 0.8,
        },
        headStyles: {
          fillColor: [243, 247, 255],
          textColor: 20,
          lineColor: 210,
        },
        margin: { left: margin, right: margin },
      });
    }

    // Footer
    const h = doc.internal.pageSize.getHeight();
    doc.setFontSize(10);
    doc.setTextColor(120);
    doc.text(`Status: ${data.status} • Diekspor ${fmtID()}`, margin, h - 26);
    doc.setTextColor(0);
    doc.save(`Tiket-${data.ticket}.pdf`);
  };

  // PDF Surat Permintaan (desain sederhana, TANPA QR)
  const downloadSuratPermintaanPdf = () => {
    if (isBorrow) return;
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const margin = 42;
    let y = margin;

    // Judul center
    doc.setFontSize(16);
    doc.text(
      "Surat Permintaan Barang",
      doc.internal.pageSize.getWidth() / 2,
      y,
      { align: "center" }
    );
    y += 24;

    // Baris informasi sederhana
    const nomor = buildNomorSurat(data.ticket, data.created_at);
    doc.setFontSize(12);
    doc.text(`Nomor : ${nomor}`, margin, y);
    doc.text(`Nama Pemohon : ${data.pemohon || "-"}`, 320, y);
    y += 16;
    doc.text(`Tanggal : ${fmtID(data.created_at)}`, margin, y);
    doc.text(`Fungsi : ${data.fungsi || "-"}`, 320, y);
    y += 20;

    // Tabel border hitam
    autoTable(doc, {
      startY: y,
      head: [["No", "Kode Barang", "Nama Barang", "Jumlah"]],
      body: (data.items || []).map((it, i) => [
        i + 1,
        it.kode_bmn || "-",
        it.nama || "-",
        it.qty || 0,
      ]),
      styles: { fontSize: 11, cellPadding: 6, lineColor: 0, lineWidth: 1 },
      headStyles: {
        fillColor: [255, 255, 255],
        textColor: 0,
        lineColor: 0,
        lineWidth: 1,
      },
      margin: { left: margin, right: margin },
      tableLineColor: 0,
      tableLineWidth: 1,
    });
    y = doc.lastAutoTable.finalY + 28;

    // Tanda tangan
    const w = doc.internal.pageSize.getWidth();
    const colW = (w - margin * 2) / 2;
    doc.setFontSize(12);
    doc.text("Pemohon", margin + colW / 2, y, { align: "center" });
    doc.text("Staff Pengelola Gudang", margin + colW + colW / 2, y, {
      align: "center",
    });
    const lineY = y + 60;
    doc.setDrawColor(0);
    doc.line(margin + 30, lineY, margin + colW - 30, lineY);
    doc.line(margin + colW + 30, lineY, margin + colW + colW - 30, lineY);
    const nameY = lineY + 16;
    doc.text(data.pemohon || "-", margin + colW / 2, nameY, {
      align: "center",
    });
    doc.text(data.staff_name || "-", margin + colW + colW / 2, nameY, {
      align: "center",
    });

    // Footer kecil
    doc.setFontSize(9);
    doc.setTextColor(120);
    doc.text(
      `Nomor: ${nomor} • Tiket: ${data.ticket}`,
      margin,
      doc.internal.pageSize.getHeight() - 26
    );

    doc.save(`Surat-Permintaan-${data.ticket}.pdf`);
  };

  // Unduh Agenda ICS (peminjaman)
  const downloadAgendaICS = () => {
    if (!isBorrow) return;
    const itemTitle =
      (data.assets || []).map((a) => a.nama).join(", ") || "Peminjaman BMN";
    const desc = `Pemohon: ${data.pemohon} • Tiket: ${data.ticket}`;
    downloadICS({
      title: `Peminjaman: ${itemTitle}`,
      description: desc,
      startDate: data.tgl_pinjam,
      endDate: data.rencana_kembali,
      location: data.lokasi || "—",
      url: `${window.location.origin}/tiket/${data.ticket}`,
      uid: `${data.ticket}@simba`,
    });
  };

  // -------- VIEW ----------
  return (
    <div className="space-y-6">
      <Card className="p-5">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xs text-muted">Kode Tiket</div>
            <div className="text-2xl font-bold tracking-tight">
              {data.ticket}
            </div>
            <div className="mt-1 text-sm">
              Status:{" "}
              <span className="font-medium capitalize">{data.status}</span>
            </div>

            {/* Link + Copy */}
            <div className="mt-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <input
                className="w-full sm:w-[420px] h-10 px-3 rounded-lg border border-border text-sm"
                value={ticketUrl}
                readOnly
                onFocus={(e) => e.target.select()}
              />
              <Button
                variant="secondary"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(ticketUrl);
                    alert("Link tiket disalin.");
                  } catch {
                    prompt("Salin link tiket berikut:", ticketUrl);
                  }
                }}
              >
                Salin Link
              </Button>
            </div>

            {/* Nomor surat (hanya untuk permintaan) */}
            {type === "supply" && (
              <div className="text-sm text-muted mt-2">
                Nomor Surat:{" "}
                <span className="font-medium">
                  {buildNomorSurat(data.ticket, data.created_at)}
                </span>
              </div>
            )}
          </div>

          {/* QR hanya pratinjau & dipakai di PDF Tiket */}
          <div className="shrink-0 text-center">
            {qrUrl ? (
              <>
                <img
                  src={qrUrl}
                  alt="QR Tiket"
                  className="w-28 h-28 mx-auto rounded-md border border-border bg-white"
                />
                <div className="text-[11px] text-muted mt-1">
                  Scan untuk buka tiket
                </div>
              </>
            ) : (
              <div className="text-xs text-muted">
                QR belum tersedia (pasang paket <code>qrcode</code>).
              </div>
            )}
            <div className="mt-3 flex flex-col gap-2">
              <Button variant="secondary" onClick={downloadTicketPdf}>
                Unduh PDF Tiket
              </Button>
              {type === "supply" && (
                <Button onClick={downloadSuratPermintaanPdf}>
                  Unduh Surat Permintaan (PDF)
                </Button>
              )}
              {type === "borrow" && (
                <Button variant="secondary" onClick={downloadAgendaICS}>
                  Unduh Agenda (ICS)
                </Button>
              )}
              <Link to="/">
                <Button variant="secondary">Kembali ke Beranda</Button>
              </Link>
            </div>
          </div>
        </div>
      </Card>

      <Card className="p-5">
        <div className="font-semibold mb-3">Tahapan Proses</div>
        <Stepper steps={data.steps || []} />
      </Card>

      <div className="grid md:grid-cols-2 gap-4">
        <Card className="p-5">
          <div className="font-semibold mb-3">
            {isBorrow ? "Detail Peminjaman" : "Detail Permintaan Persediaan"}
          </div>
          <div className="grid grid-cols-2 gap-y-2 text-sm">
            <div className="text-muted">Pemohon</div>
            <div className="font-medium">{data.pemohon}</div>
            <div className="text-muted">Fungsi</div>
            <div className="font-medium">{data.fungsi}</div>
            <div className="text-muted">WhatsApp</div>
            <div className="font-medium">{data.wa}</div>
            {isBorrow ? (
              <>
                <div className="text-muted">Keperluan</div>
                <div className="font-medium">{data.keperluan}</div>
                <div className="text-muted">Lokasi</div>
                <div className="font-medium">{data.lokasi}</div>
                <div className="text-muted">Tanggal</div>
                <div className="font-medium">
                  {data.tgl_pinjam} → {data.rencana_kembali}
                </div>
              </>
            ) : (
              <>
                <div className="text-muted">Catatan</div>
                <div className="font-medium">{data.catatan || "-"}</div>
                {data.created_at && (
                  <>
                    <div className="text-muted">Tanggal Permintaan</div>
                    <div className="font-medium">{fmtID(data.created_at)}</div>
                  </>
                )}
              </>
            )}
          </div>
        </Card>

        <Card className="p-5">
          <div className="font-semibold mb-3">Daftar Item</div>
          {!data.assets && !data.items && (
            <div className="text-sm text-muted">-</div>
          )}
          <ul className="space-y-2">
            {(isBorrow ? data.assets || [] : data.items || []).map((a) => (
              <li key={a.id} className="border rounded-lg p-3 bg-white text-sm">
                <div className="font-medium">
                  {a.nama}
                  {a.merek ? ` • ${a.merek}` : ""}
                </div>
                <div className="text-xs text-muted">
                  {a.kode_bmn}
                  {a.nup ? ` • NUP ${a.nup}` : ""}
                  {a.qty ? ` • Qty ${a.qty}` : ""}
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
