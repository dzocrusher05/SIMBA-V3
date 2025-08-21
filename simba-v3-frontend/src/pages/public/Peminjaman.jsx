// src/pages/public/Peminjaman.jsx
import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Field from "../../components/ui/Field";
import StatusBadge from "../../components/common/StatusBadge";
import Modal from "../../components/ui/Modal";
import QrScanner from "../../components/ui/QrScanner";
import CalendarMonth from "../../components/ui/CalendarMonth";
import { useDebounce } from "../../hooks/useDebounce";
import { api } from "../../lib/api";

// --- Utils WA ---
function normalizeWa(input) {
  const digits = String(input || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("0")) return "62" + digits.slice(1);
  if (digits.startsWith("62")) return digits;
  if (digits.startsWith("8")) return "62" + digits;
  return digits;
}
function isValidWa(input) {
  const n = normalizeWa(input);
  return /^62\d{9,13}$/.test(n);
}

const LOKASI_OPTIONS = [
  "Kota Palopo",
  "Kab. Luwu",
  "Kab. Luwu Utara",
  "Kab. Luwu Timur",
  "Kab. Toraja Utara",
  "Kab. Tana Toraja",
  "Kab. Enrekang",
  "Lainnya",
];

export default function Peminjaman() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    nama: "",
    fungsi: "",
    wa: "",
    keperluan: "",
    lokasi: "",
    lokasiCustom: "",
  });

  const [query, setQuery] = useState("");
  const q = useDebounce(query, 300);
  const [results, setResults] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);

  const [showCal, setShowCal] = useState(false);
  const [calMonth, setCalMonth] = useState(new Date());
  const [tglRange, setTglRange] = useState([]);
  const [reservationsMap, setReservationsMap] = useState({});
  const [conflictMap, setConflictMap] = useState({});

  const [showScan, setShowScan] = useState(false);
  const [ticket, setTicket] = useState("");
  const [sendWA, setSendWA] = useState(true);
  const [waSent, setWaSent] = useState({ ok: false, provider: null });

  const [showConfirm, setShowConfirm] = useState(false);
  const isMock = (import.meta.env.VITE_USE_MOCK ?? "1").toString() === "1";

  useEffect(() => {
    let alive = true;
    api.getAssets({ search: q }).then((res) => {
      if (alive) setResults(res.items);
    });
    return () => {
      alive = false;
    };
  }, [q]);

  useEffect(() => {
    let alive = true;
    (async () => {
      const map = {};
      for (const it of selectedItems) {
        const res = await api.getAssetReservations(it.id);
        map[it.id] = res.items || [];
      }
      if (alive) setReservationsMap(map);
    })();
    return () => {
      alive = false;
    };
  }, [selectedItems]);

  const [tglPinjam, tglKembali] = tglRange;
  const fmt = (d) => (d ? new Date(d).toISOString().slice(0, 10) : "");
  useEffect(() => {
    let alive = true;
    (async () => {
      const map = {};
      if (tglPinjam && tglKembali) {
        const start = fmt(tglPinjam),
          end = fmt(tglKembali);
        await Promise.all(
          selectedItems.map(async (it) => {
            const r = await api.checkAssetConflict(it.id, start, end);
            map[it.id] = r;
          })
        );
      }
      if (alive) setConflictMap(map);
    })();
    return () => {
      alive = false;
    };
  }, [selectedItems, tglPinjam, tglKembali]);

  const mergedReservations = useMemo(() => {
    const list = [];
    for (const it of selectedItems) {
      const arr = reservationsMap[it.id] || [];
      for (const r of arr) {
        list.push({
          start: r.start,
          end: r.end,
          ticket: `${r.ticket} • ${it.nama}`,
        });
      }
    }
    return list.sort((a, b) => a.start.localeCompare(b.start));
  }, [reservationsMap, selectedItems]);

  const isSelected = (id) => selectedItems.some((x) => x.id === id);
  const addItem = (it) => {
    if (!isSelected(it.id)) setSelectedItems((prev) => [...prev, it]);
  };
  const removeItem = (id) =>
    setSelectedItems((prev) => prev.filter((x) => x.id !== id));
  const clearSelection = () => setSelectedItems([]);

  const pickFromCalendar = (d) => {
    const dd = new Date(d);
    dd.setHours(0, 0, 0, 0);
    const [a, b] = tglRange;
    if (!a || (a && b)) setTglRange([dd]);
    else setTglRange(dd < a ? [dd, a] : [a, dd]);
  };
  const resetTanggal = () => setTglRange([]);

  const waOk = isValidWa(form.wa);
  const lokasiReal =
    form.lokasi === "Lainnya" ? (form.lokasiCustom || "").trim() : form.lokasi;
  const lokasiOk = !!lokasiReal;
  const anyConflict = useMemo(
    () => Object.values(conflictMap).some((v) => v?.conflict),
    [conflictMap]
  );

  const canSubmit = useMemo(
    () =>
      !!form.nama &&
      !!form.fungsi &&
      waOk &&
      selectedItems.length > 0 &&
      !!tglPinjam &&
      !!tglKembali &&
      lokasiOk &&
      !anyConflict,
    [form, waOk, selectedItems, tglPinjam, tglKembali, lokasiOk, anyConflict]
  );

  const actuallySubmit = async () => {
    const payload = {
      nama: form.nama,
      fungsi: form.fungsi,
      wa: normalizeWa(form.wa),
      keperluan: form.keperluan,
      lokasi: lokasiReal,
      tgl_pinjam: fmt(tglPinjam),
      rencana_kembali: fmt(tglKembali),
      asset_ids: selectedItems.map((x) => x.id), // multi item; detail diambil dari DB pada mock
    };
    const { ticket_code } = await api.createBorrow(payload);
    setTicket(ticket_code);

    if (sendWA && form.wa) {
      const text = `Halo ${form.nama}, pengajuan peminjaman ${
        selectedItems.map((s) => s.nama).join(", ") || "BMN"
      } (${lokasiReal}) untuk ${fmt(tglPinjam)} s/d ${fmt(
        tglKembali
      )} telah diterima.\nTiket: ${ticket_code}`;
      try {
        const res = await api.notifyWA({ to: normalizeWa(form.wa), text });
        setWaSent({
          ok: !!res?.ok,
          provider: res?.provider || (isMock ? "mock" : null),
        });
      } catch {
        setWaSent({ ok: false, provider: null });
      }
    }

    navigate(`/tiket/${ticket_code}`);
  };

  const onQr = (text) => {
    const s = text.trim().toLowerCase();
    const inResults = results.find(
      (a) => a.kode_bmn.toLowerCase() === s || a.nup.toLowerCase() === s
    );
    if (inResults) addItem(inResults);
    setShowScan(false);
  };

  const fade = {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.28, ease: "easeOut" },
  };

  return (
    <div className="grid md:grid-cols-12 gap-6">
      {/* KIRI */}
      <div className="md:col-span-8 space-y-6">
        <motion.div {...fade}>
          <Card className="p-5">
            <h2 className="text-lg font-semibold tracking-tight mb-4">
              Identitas Pemohon
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Nama">
                <Input
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                />
              </Field>
              <Field label="Fungsi">
                <Input
                  value={form.fungsi}
                  onChange={(e) => setForm({ ...form, fungsi: e.target.value })}
                />
              </Field>
              <Field label="No. WA">
                <Input
                  placeholder="0812xxxxxxx"
                  value={form.wa}
                  onChange={(e) => setForm({ ...form, wa: e.target.value })}
                  onBlur={(e) =>
                    setForm((f) => ({
                      ...f,
                      wa: e.target.value.replace(/\s+/g, ""),
                    }))
                  }
                />
                <div className="text-[12px] mt-1">
                  {form.wa ? (
                    waOk ? (
                      <span className="text-green-700">
                        Akan dikirim ke: <b>{normalizeWa(form.wa)}</b>
                      </span>
                    ) : (
                      <span className="text-red-700">
                        Nomor WA tidak valid. Gunakan format 081… atau 62…
                      </span>
                    )
                  ) : (
                    <span className="text-muted">
                      Bisa ketik 081… — sistem otomatis ubah ke 62… saat kirim.
                    </span>
                  )}
                </div>
              </Field>
              <Field label="Keperluan">
                <Input
                  value={form.keperluan}
                  onChange={(e) =>
                    setForm({ ...form, keperluan: e.target.value })
                  }
                />
              </Field>

              <Field label="Lokasi Peminjaman">
                <select
                  className="block w-full h-11 px-3 rounded-xl border border-border bg-white focus:outline-none focus:ring-2 focus:ring-ink/10 focus:border-ink/20 transition"
                  value={form.lokasi}
                  onChange={(e) => setForm({ ...form, lokasi: e.target.value })}
                >
                  <option value="">Pilih lokasi</option>
                  {LOKASI_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                {form.lokasi === "Lainnya" && (
                  <Input
                    className="mt-2"
                    placeholder="Tulis lokasi tujuan lain"
                    value={form.lokasiCustom}
                    onChange={(e) =>
                      setForm({ ...form, lokasiCustom: e.target.value })
                    }
                  />
                )}
              </Field>

              <Field label="Tanggal Peminjaman" className="sm:col-span-2">
                <div className="text-sm">
                  {tglPinjam && tglKembali ? (
                    <span className="font-medium">
                      {fmt(tglPinjam)} → {fmt(tglKembali)}
                    </span>
                  ) : (
                    <span className="text-muted">
                      Belum dipilih (pilih aset dulu, lalu pilih tanggal di
                      Ringkasan)
                    </span>
                  )}
                </div>
              </Field>
            </div>
          </Card>
        </motion.div>

        <motion.div {...fade}>
          <Card className="p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold tracking-tight">
                Pilih BMN
              </h2>
              <div className="flex gap-2">
                <Button onClick={() => setShowScan(true)}>Scan QR</Button>
              </div>
            </div>

            <Field label="Cari BMN">
              <Input
                placeholder="Cari kode/nama/merek"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </Field>

            <div className="mt-3 space-y-2">
              {results.length === 0 && (
                <div className="text-sm text-muted">
                  Belum ada hasil. Ketik untuk mencari atau pakai Scan QR.
                </div>
              )}
              {results.map((it, idx) => {
                const active = isSelected(it.id);
                return (
                  <motion.div
                    key={it.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.02 }}
                    className={`w-full p-3 bg-white border border-border rounded-xl flex items-center justify-between ${
                      active ? "ring-2 ring-ink/10" : ""
                    }`}
                  >
                    <div className="text-left">
                      <div className="font-medium">
                        {it.nama} • {it.merek}
                      </div>
                      <div className="text-xs text-muted">
                        {it.kode_bmn} • NUP {it.nup}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={it.status} />
                      {active ? (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => removeItem(it.id)}
                        >
                          Hapus
                        </Button>
                      ) : (
                        <Button size="sm" onClick={() => addItem(it)}>
                          Tambah
                        </Button>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </Card>
        </motion.div>
      </div>

      {/* KANAN */}
      <motion.div {...fade} className="md:col-span-4">
        <Card className="p-5 md:sticky md:top-20 self-start">
          <h2 className="text-lg font-semibold tracking-tight mb-4">
            Ringkasan
          </h2>

          <div className="text-sm space-y-3">
            <div className="grid grid-cols-2 gap-y-1">
              <div className="text-muted">Nama</div>
              <div className="font-medium text-right">{form.nama || "-"}</div>
              <div className="text-muted">Fungsi</div>
              <div className="font-medium text-right">{form.fungsi || "-"}</div>
              <div className="text-muted">WhatsApp</div>
              <div className="font-medium text-right">
                {form.wa ? normalizeWa(form.wa) : "-"}
              </div>
              <div className="text-muted">Keperluan</div>
              <div className="font-medium text-right">
                {form.keperluan || "-"}
              </div>
              <div className="text-muted">Lokasi</div>
              <div className="font-medium text-right">{lokasiReal || "-"}</div>
              <div className="text-muted">Tanggal</div>
              <div className="font-medium text-right">
                {tglPinjam ? fmt(tglPinjam) : "–"} →{" "}
                {tglKembali ? fmt(tglKembali) : "–"}
              </div>
              <div className="text-muted">Jumlah Item</div>
              <div className="font-medium text-right">
                {selectedItems.length}
              </div>
            </div>

            <div>
              <div className="text-muted mb-1">Detail Item</div>
              {selectedItems.length === 0 && (
                <div className="text-muted">-</div>
              )}
              <ul className="space-y-2">
                {selectedItems.map((it) => (
                  <li key={it.id} className="border rounded-lg p-3 bg-white">
                    <div className="font-medium">
                      {it.nama} • {it.merek}
                    </div>
                    <div className="text-xs text-muted">
                      {it.kode_bmn} • NUP {it.nup}
                    </div>
                  </li>
                ))}
              </ul>
              {selectedItems.length > 0 && (
                <div className="mt-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={clearSelection}
                  >
                    Kosongkan
                  </Button>
                </div>
              )}
            </div>

            {selectedItems.length > 0 && (
              <div className="flex items-center gap-2">
                <Button size="sm" onClick={() => setShowCal(true)}>
                  {tglPinjam && tglKembali ? "Ubah Tanggal" : "Pilih Tanggal"}
                </Button>
                {tglPinjam && tglKembali && (
                  <Button size="sm" variant="secondary" onClick={resetTanggal}>
                    Reset
                  </Button>
                )}
              </div>
            )}

            {selectedItems.length > 0 && tglPinjam && tglKembali && (
              <div
                className={`p-3 rounded-xl border ${
                  Object.values(conflictMap).some((v) => v?.conflict)
                    ? "bg-red-50 border-red-200 text-red-700"
                    : "bg-green-50 border-green-200 text-green-700"
                }`}
              >
                {Object.values(conflictMap).some((v) => v?.conflict) ? (
                  <div>
                    Ada jadwal <b>bentrok</b> pada:
                    <ul className="list-disc ml-5 mt-1">
                      {selectedItems.map((it) => {
                        const c = conflictMap[it.id];
                        if (!c?.conflict) return null;
                        return (
                          <li key={it.id}>
                            {it.nama}:{" "}
                            {c.overlaps
                              .map((o, i) => `${o.start}→${o.end}`)
                              .join(", ")}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ) : (
                  <div>Semua tanggal tersedia ✔️</div>
                )}
              </div>
            )}

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={sendWA}
                onChange={(e) => setSendWA(e.target.checked)}
              />
              Kirim notifikasi WA ke {form.wa ? normalizeWa(form.wa) : "No. WA"}
            </label>

            <p className="text-xs text-muted">
              Dengan mengajukan, Anda menyetujui ketentuan peminjaman tanpa
              tanda tangan fisik.
            </p>
            <Button
              onClick={() => setShowConfirm(true)}
              className="w-full"
              disabled={!canSubmit}
            >
              Ajukan
            </Button>
          </div>
        </Card>
      </motion.div>

      {/* MODALs */}
      <Modal
        open={showScan}
        onClose={() => setShowScan(false)}
        title="Scan QR BMN"
      >
        <QrScanner onResult={onQr} onClose={() => setShowScan(false)} />
        <div className="text-xs text-muted mt-3">
          Arahkan kamera ke QR pada label BMN (kode BMN atau NUP).
        </div>
      </Modal>

      <Modal
        open={showCal}
        onClose={() => setShowCal(false)}
        title={`Kalender • ${
          selectedItems.length
            ? selectedItems.map((s) => s.nama).join(", ")
            : "-"
        }`}
      >
        {selectedItems.length ? (
          <>
            <CalendarMonth
              month={calMonth}
              onMonthChange={setCalMonth}
              reservations={mergedReservations}
              selectedRange={[tglPinjam || null, tglKembali || null]}
              onPick={(d) => pickFromCalendar(d)}
            />
            <div className="mt-3 flex items-center justify-between">
              <div className="text-xs text-muted">
                Klik 2 tanggal untuk memilih rentang. Klik lagi untuk mengubah.
              </div>
              <Button size="sm" variant="secondary" onClick={resetTanggal}>
                Reset
              </Button>
            </div>
          </>
        ) : (
          <div className="text-sm text-muted">
            Pilih minimal satu aset terlebih dulu.
          </div>
        )}
      </Modal>

      {/* DIALOG KONFIRMASI */}
      <Modal
        open={showConfirm}
        onClose={() => setShowConfirm(false)}
        title="Konfirmasi Pengajuan"
      >
        <div className="space-y-3 text-sm">
          <div className="grid grid-cols-2 gap-y-1">
            <div className="text-muted">Nama</div>
            <div className="text-right font-medium">{form.nama}</div>
            <div className="text-muted">Fungsi</div>
            <div className="text-right font-medium">{form.fungsi}</div>
            <div className="text-muted">WhatsApp</div>
            <div className="text-right font-medium">{normalizeWa(form.wa)}</div>
            <div className="text-muted">Keperluan</div>
            <div className="text-right font-medium">
              {form.keperluan || "-"}
            </div>
            <div className="text-muted">Lokasi</div>
            <div className="text-right font-medium">{lokasiReal}</div>
            <div className="text-muted">Tanggal</div>
            <div className="text-right font-medium">
              {fmt(tglPinjam)} → {fmt(tglKembali)}
            </div>
          </div>

          <div className="mt-2">
            <div className="text-muted">Detail Item</div>
            <ul className="mt-1 space-y-1">
              {selectedItems.map((it) => (
                <li key={it.id} className="border rounded-lg p-2 bg-white">
                  <div className="font-medium">
                    {it.nama} • {it.merek}
                  </div>
                  <div className="text-[12px] text-muted">
                    {it.kode_bmn} • NUP {it.nup}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex justify-end gap-2 mt-3">
            <Button variant="secondary" onClick={() => setShowConfirm(false)}>
              Kembali
            </Button>
            <Button onClick={actuallySubmit} disabled={!canSubmit}>
              Ya, Ajukan
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
