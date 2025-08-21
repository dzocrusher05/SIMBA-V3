// src/lib/waTemplates.js
const KEY = "simba_wa_templates_v1";

const DEFAULTS = {
  // Peminjaman
  borrow_pengajuan: `Halo {nama}, pengajuan *peminjaman BMN* Anda telah diterima.
Tiket: {ticket}
Barang: {ringkas}
Tanggal: {tanggal}
Lihat tiket: {link}`,

  // Permintaan Persediaan
  supply_pengajuan: `Halo {nama}, *permintaan persediaan* Anda telah diterima.
Tiket: {ticket}
Item: {ringkas}
Tanggal: {tanggal}
Lihat tiket: {link}`,

  // Tambahan (untuk admin)
  borrow_disetujui: `Halo {nama}, pengajuan peminjaman Anda *disetujui*. Tiket: {ticket}`,
  borrow_reminder: `Pengingat H-1: {nama}, mohon kembalikan BMN sesuai jadwal besok. Tiket: {ticket}`,
  borrow_terlambat: `Status terlambat: {nama}, mohon segera kembalikan BMN. Tiket: {ticket}`,
};

export function loadTemplates() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULTS };
    const obj = JSON.parse(raw);
    return { ...DEFAULTS, ...obj };
  } catch {
    return { ...DEFAULTS };
  }
}
export function saveTemplates(obj) {
  const merged = { ...DEFAULTS, ...obj };
  localStorage.setItem(KEY, JSON.stringify(merged));
  return merged;
}

/** Simple template renderer */
export function renderTemplate(tpl, data = {}) {
  return String(tpl || "").replace(/\{(\w+)\}/g, (_, k) =>
    k in data ? String(data[k]) : ""
  );
}
