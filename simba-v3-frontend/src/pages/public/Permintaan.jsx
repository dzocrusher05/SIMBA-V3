// src/pages/public/Permintaan.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Field from "../../components/ui/Field";
import Modal from "../../components/ui/Modal";
import { useDebounce } from "../../hooks/useDebounce";
import { api } from "../../lib/api";
import { useToast } from "../../context/ToastProvider";
import { loadTemplates, renderTemplate } from "../../lib/waTemplates";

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

export default function Permintaan() {
  const navigate = useNavigate();
  const toast = useToast();
  const templates = loadTemplates();

  // Identitas
  const [form, setForm] = useState({
    nama: "",
    fungsi: "",
    wa: "",
    catatan: "",
  });

  // Pencarian + hasil
  const [q, setQ] = useState("");
  const deb = useDebounce(q, 300);
  const [results, setResults] = useState([]);

  // Keranjang
  const [cart, setCart] = useState([]);
  const [sendWA, setSendWA] = useState(true);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    let alive = true;
    api
      .getSupplies({ search: deb })
      .then((res) => alive && setResults(res.items));
    return () => {
      alive = false;
    };
  }, [deb]);

  const addToCart = (item) =>
    setCart((prev) =>
      prev.find((x) => x.id === item.id) ? prev : [...prev, { ...item, qty: 1 }]
    );
  const removeFromCart = (id) =>
    setCart((prev) => prev.filter((x) => x.id !== id));
  const setQty = (id, qty) =>
    setCart((prev) => prev.map((x) => (x.id === id ? { ...x, qty } : x)));
  const setEst = (id, est) =>
    setCart((prev) => prev.map((x) => (x.id === id ? { ...x, est } : x)));
  const qtyValid = (it) =>
    Number(it.qty) >= 1 && Number(it.qty) <= Number(it.stok || 0);

  const waOk = isValidWa(form.wa);
  const canSubmit =
    !!form.nama &&
    !!form.fungsi &&
    waOk &&
    cart.length > 0 &&
    cart.every(qtyValid);

  const submit = async () => {
    try {
      const payload = {
        nama: form.nama,
        fungsi: form.fungsi,
        wa: normalizeWa(form.wa),
        catatan: form.catatan,
        items: cart.map((c) => ({
          id: c.id,
          qty: Number(c.qty || 0),
          est: Number(c.est || 0),
        })),
      };
      const { ticket_code } = await api.createSupplyRequest(payload);

      if (sendWA && form.wa) {
        const ringkas = cart.map((c) => `${c.nama} x${c.qty}`).join(", ");
        const text = renderTemplate(templates.supply_pengajuan, {
          nama: form.nama,
          ticket: ticket_code,
          ringkas,
          tanggal: new Date().toLocaleDateString("id-ID"),
          link: `${window.location.origin}/tiket/${ticket_code}`,
        });
        try {
          await api.notifyWA({ to: normalizeWa(form.wa), text });
        } catch {}
      }

      toast.push({
        title: "Permintaan terkirim",
        description: `Tiket: ${ticket_code}`,
        variant: "success",
      });
      navigate(`/tiket/${ticket_code}`);
    } catch (e) {
      toast.push({
        title: "Gagal mengajukan",
        description: e?.message || "Terjadi kesalahan",
        variant: "error",
      });
    }
  };

  const fade = {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.28, ease: "easeOut" },
  };

  return (
    <div className="grid md:grid-cols-12 gap-6">
      {/* Kiri */}
      <div className="md:col-span-8 space-y-6">
        {/* Identitas */}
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
                        Nomor WA tidak valid. Gunakan 081… atau 62…
                      </span>
                    )
                  ) : (
                    <span className="text-muted">
                      Boleh ketik 081… — sistem otomatis jadi 62… saat kirim.
                    </span>
                  )}
                </div>
              </Field>
              <Field label="Catatan (opsional)">
                <Input
                  value={form.catatan}
                  onChange={(e) =>
                    setForm({ ...form, catatan: e.target.value })
                  }
                />
              </Field>
            </div>
          </Card>
        </motion.div>

        {/* Pilih Persediaan */}
        <motion.div {...fade}>
          <Card className="p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold tracking-tight">
                Pilih Persediaan
              </h2>
            </div>

            <Field label="Cari Persediaan">
              <Input
                placeholder="Cari nama/kode"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </Field>

            <div className="mt-3 space-y-2">
              {results.length === 0 && (
                <div className="text-sm text-muted">
                  Belum ada hasil. Ketik untuk mencari.
                </div>
              )}
              {results.map((it, idx) => {
                const inCart = cart.some((c) => c.id === it.id);
                return (
                  <motion.div
                    key={it.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.02 }}
                    className={`w-full p-3 bg-white border border-border rounded-xl flex items-center justify-between ${
                      inCart ? "ring-2 ring-ink/10" : ""
                    }`}
                  >
                    <div className="text-left">
                      <div className="font-medium">{it.nama}</div>
                      <div className="text-xs text-muted">
                        {it.kode_bmn} • Stok {it.stok}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {inCart ? (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => removeFromCart(it.id)}
                        >
                          Hapus
                        </Button>
                      ) : (
                        <Button size="sm" onClick={() => addToCart(it)}>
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

        {/* Keranjang */}
        {cart.length > 0 && (
          <motion.div {...fade}>
            <Card className="p-5">
              <h2 className="text-lg font-semibold tracking-tight mb-3">
                Keranjang
              </h2>
              <div className="space-y-2">
                {cart.map((item) => {
                  const invalid = !qtyValid(item);
                  return (
                    <div
                      key={item.id}
                      className="border rounded-xl p-3 bg-white"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <div className="font-medium">{item.nama}</div>
                          <div className="text-xs text-muted">
                            {item.kode_bmn} • Stok {item.stok}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min={1}
                            max={item.stok}
                            className="w-20 h-10 rounded-lg border border-border px-2 text-sm"
                            value={item.qty}
                            onChange={(e) =>
                              setQty(item.id, Number(e.target.value))
                            }
                          />
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => removeFromCart(item.id)}
                          >
                            Hapus
                          </Button>
                        </div>
                      </div>
                      <div className="mt-2 grid sm:grid-cols-2 gap-2">
                        <div className="text-[12px] text-muted">
                          Estimasi pemakaian bulanan (opsional)
                        </div>
                        <input
                          type="number"
                          min={0}
                          className="w-28 h-9 rounded-lg border border-border px-2 text-sm justify-self-start"
                          value={item.est ?? ""}
                          placeholder="0"
                          onChange={(e) =>
                            setEst(item.id, Number(e.target.value))
                          }
                        />
                      </div>
                      {invalid && (
                        <div className="text-xs text-red-700 mt-1">
                          Jumlah melebihi stok atau tidak valid.
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </Card>
          </motion.div>
        )}
      </div>

      {/* Kanan: Ringkasan */}
      <motion.div {...fade} className="md:col-span-4">
        <Card className="p-5 md:sticky md:top-20 self-start">
          <h2 className="text-lg font-semibold tracking-tight mb-4">
            Ringkasan
          </h2>
          <div className="text-sm space-y-3">
            <div className="grid grid-cols-2 gap-y-1">
              <div className="text-muted">Nama</div>
              <div className="text-right font-medium">{form.nama || "-"}</div>
              <div className="text-muted">Fungsi</div>
              <div className="text-right font-medium">{form.fungsi || "-"}</div>
              <div className="text-muted">WhatsApp</div>
              <div className="text-right font-medium">
                {form.wa ? normalizeWa(form.wa) : "-"}
              </div>
              <div className="text-muted">Catatan</div>
              <div className="text-right font-medium">
                {form.catatan || "-"}
              </div>
              <div className="text-muted">Jumlah Item</div>
              <div className="text-right font-medium">{cart.length}</div>
            </div>

            <div>
              <div className="text-muted mb-1">Detail Item</div>
              {cart.length === 0 && <div className="text-muted">-</div>}
              <ul className="space-y-2">
                {cart.map((it) => (
                  <li key={it.id} className="border rounded-lg p-3 bg-white">
                    <div className="font-medium">{it.nama}</div>
                    <div className="text-xs text-muted">
                      {it.kode_bmn} • Qty {it.qty}
                      {typeof it.est === "number" && !Number.isNaN(it.est)
                        ? ` • Est/bulan ${it.est}`
                        : ""}
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={sendWA}
                onChange={(e) => setSendWA(e.target.checked)}
              />
              Kirim notifikasi WA ke {form.wa ? normalizeWa(form.wa) : "No. WA"}
            </label>

            <p className="text-xs text-muted">
              Dengan mengajukan, Anda menyetujui ketentuan layanan tanpa tanda
              tangan fisik.
            </p>
            <Button
              className="w-full"
              disabled={!canSubmit}
              onClick={() => setShowConfirm(true)}
            >
              Ajukan Permintaan
            </Button>
          </div>
        </Card>
      </motion.div>

      {/* Dialog Konfirmasi */}
      <Modal
        open={showConfirm}
        onClose={() => setShowConfirm(false)}
        title="Konfirmasi Permintaan"
      >
        <div className="space-y-3 text-sm">
          <div className="grid grid-cols-2 gap-y-1">
            <div className="text-muted">Nama</div>
            <div className="text-right font-medium">{form.nama}</div>
            <div className="text-muted">Fungsi</div>
            <div className="text-right font-medium">{form.fungsi}</div>
            <div className="text-muted">WhatsApp</div>
            <div className="text-right font-medium">{normalizeWa(form.wa)}</div>
            <div className="text-muted">Catatan</div>
            <div className="text-right font-medium">{form.catatan || "-"}</div>
          </div>

          <div className="mt-2">
            <div className="text-muted">Detail Item</div>
            <ul className="mt-1 space-y-1">
              {cart.map((it) => (
                <li key={it.id} className="border rounded-lg p-2 bg-white">
                  <div className="font-medium">{it.nama}</div>
                  <div className="text-[12px] text-muted">
                    {it.kode_bmn} • Qty {it.qty}
                    {typeof it.est === "number" && !Number.isNaN(it.est)
                      ? ` • Est/bulan ${it.est}`
                      : ""}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex justify-end gap-2 mt-3">
            <Button variant="secondary" onClick={() => setShowConfirm(false)}>
              Kembali
            </Button>
            <Button onClick={submit} disabled={!canSubmit}>
              Ya, Ajukan
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
