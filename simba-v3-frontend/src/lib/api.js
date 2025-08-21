// src/lib/api.js
import axios from "axios";

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api",
  withCredentials: true,
});

const preferMock = (import.meta.env.VITE_USE_MOCK ?? "1").toString() === "1";
const isConnErr = (e) =>
  e?.code === "ERR_NETWORK" ||
  (e?.message || "").includes("ERR_CONNECTION_REFUSED");

function overlap(aStart, aEnd, bStart, bEnd) {
  return aStart <= bEnd && aEnd >= bStart;
}
function genTicket() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789";
  let code = "";
  for (let i = 0; i < 6; i++)
    code += chars[Math.floor(Math.random() * chars.length)];
  return `SIMBA-${code}`;
}

// ----------------------- MOCK DB -----------------------
const mockDB = {
  assets: [
    {
      id: 1,
      kode_bmn: "410101",
      nup: "0001",
      nama: "Laptop A",
      merek: "Dell",
      status: "tersedia",
    },
    {
      id: 2,
      kode_bmn: "410102",
      nup: "0002",
      nama: "Laptop B",
      merek: "HP",
      status: "dipinjam",
    },
    {
      id: 3,
      kode_bmn: "410103",
      nup: "0003",
      nama: "Proyektor 1",
      merek: "Epson",
      status: "tersedia",
    },
    {
      id: 4,
      kode_bmn: "410104",
      nup: "0004",
      nama: "Pointer",
      merek: "Logitech",
      status: "tersedia",
    },
  ],
  borrows: [],
  supplies: [
    { id: 101, kode_bmn: "170101", nama: "Kertas A4", stok: 120 },
    { id: 102, kode_bmn: "170102", nama: "Pulpen Biru", stok: 80 },
    { id: 103, kode_bmn: "170103", nama: "Map Folder", stok: 45 },
  ],
  supplyRequests: [
    // contoh struktur di bawah akan diisi oleh createSupplyRequest
    // {
    //   id, ticket_code, pemohon_nama, fungsi, wa, catatan,
    //   items:[{id,kode_bmn,nama,qty}],
    //   created_at, staff_name, status
    // }
  ],
  reservations: [
    {
      asset_id: 1,
      start: "2025-08-20",
      end: "2025-08-22",
      ticket: "SIMBA-ABC123",
    },
  ],
};

// ----------------------- MOCK IMPL -----------------------
const mock = {
  // ASSETS
  async getAssets({ search = "" } = {}) {
    const s = (search || "").toLowerCase();
    const items = mockDB.assets.filter(
      (a) =>
        a.nama.toLowerCase().includes(s) ||
        a.merek.toLowerCase().includes(s) ||
        a.kode_bmn.includes(s) ||
        a.nup.includes(s)
    );
    return { items };
  },
  async getAssetReservations(asset_id) {
    const items = mockDB.reservations.filter(
      (r) => r.asset_id === Number(asset_id)
    );
    items.sort((a, b) => a.start.localeCompare(b.start));
    return { items };
  },
  async checkAssetConflict(asset_id, start, end) {
    const items = mockDB.reservations.filter(
      (r) => r.asset_id === Number(asset_id)
    );
    const overlaps = items.filter((r) => overlap(start, end, r.start, r.end));
    return { conflict: overlaps.length > 0, overlaps };
  },
  async createBorrow(payload) {
    const ids = Array.isArray(payload.asset_ids)
      ? payload.asset_ids.map(Number)
      : [];
    const assets = ids.map((id) => {
      const a = mockDB.assets.find((x) => x.id === id);
      return a
        ? {
            id: a.id,
            nama: a.nama,
            merek: a.merek,
            kode_bmn: a.kode_bmn,
            nup: a.nup,
          }
        : { id, nama: "-", merek: "-", kode_bmn: "-", nup: "-" };
    });
    const ticket_code = genTicket();
    mockDB.borrows.unshift({
      id: Date.now(),
      ticket_code,
      pemohon_nama: payload.nama || "-",
      fungsi: payload.fungsi || "-",
      keperluan: payload.keperluan || "-",
      wa: payload.wa || "",
      lokasi: payload.lokasi || "-",
      tgl_pinjam: payload.tgl_pinjam,
      rencana_kembali: payload.rencana_kembali,
      assets,
      status: "pengajuan",
    });
    if (payload.tgl_pinjam && payload.rencana_kembali) {
      for (const id of ids)
        mockDB.reservations.push({
          asset_id: id,
          start: payload.tgl_pinjam,
          end: payload.rencana_kembali,
          ticket: ticket_code,
        });
    }
    return { ticket_code };
  },
  async listBorrows() {
    return {
      items: mockDB.borrows.map((b) => ({
        ticket: b.ticket_code,
        pemohon: b.pemohon_nama,
        aset: (b.assets || []).map((x) => x.nama).join(", ") || "-",
        tgl_pinjam: b.tgl_pinjam,
        rencana: b.rencana_kembali,
        status: b.status,
      })),
    };
  },
  async getBorrowByTicket(ticket) {
    const b = mockDB.borrows.find((x) => x.ticket_code === ticket);
    if (!b) throw new Error("Tiket tidak ditemukan");
    const order = ["pengajuan", "disetujui", "dipinjam", "selesai"];
    const idx = Math.max(0, order.indexOf(b.status));
    const steps = [
      { key: "pengajuan", label: "Pengajuan", done: idx >= 0 },
      { key: "disetujui", label: "Disetujui", done: idx >= 1 },
      { key: "dipinjam", label: "Dipinjam", done: idx >= 2 },
      { key: "selesai", label: "Dikembalikan", done: idx >= 3 },
    ];
    return {
      ticket: b.ticket_code,
      pemohon: b.pemohon_nama,
      fungsi: b.fungsi,
      keperluan: b.keperluan,
      wa: b.wa,
      lokasi: b.lokasi,
      tgl_pinjam: b.tgl_pinjam,
      rencana_kembali: b.rencana_kembali,
      assets: b.assets || [],
      status: b.status,
      steps,
    };
  },

  // SUPPLIES
  async getSupplies({ search = "" } = {}) {
    const s = (search || "").toLowerCase();
    const items = mockDB.supplies.filter(
      (x) => x.nama.toLowerCase().includes(s) || x.kode_bmn.includes(s)
    );
    return { items };
  },
  async createSupplyRequest(payload) {
    const cart = Array.isArray(payload.items) ? payload.items : [];
    if (!cart.length) throw new Error("Keranjang kosong.");
    // validasi & build detail
    const detailed = cart.map((it) => {
      const sup = mockDB.supplies.find((s) => s.id === Number(it.id));
      const qty = Number(it.qty) || 0;
      if (!sup) throw new Error("Item tidak ditemukan.");
      if (qty < 1 || qty > sup.stok)
        throw new Error(`Qty ${sup.nama} melebihi stok.`);
      return { id: sup.id, kode_bmn: sup.kode_bmn, nama: sup.nama, qty };
    });
    // kurangi stok
    for (const d of detailed) {
      const sup = mockDB.supplies.find((s) => s.id === d.id);
      sup.stok -= d.qty;
    }
    const ticket_code = genTicket();
    mockDB.supplyRequests.unshift({
      id: Date.now(),
      ticket_code,
      pemohon_nama: payload.nama || "-",
      fungsi: payload.fungsi || "-",
      wa: payload.wa || "",
      catatan: payload.catatan || "-",
      items: detailed,
      created_at: new Date().toISOString(), // ⬅️ waktu pembuatan
      staff_name: "Petugas Gudang (Mock)", // ⬅️ nama staff dari “database”
      status: "pengajuan",
    });
    return { ticket_code };
  },
  async listSupplyRequests() {
    return {
      items: mockDB.supplyRequests.map((r) => ({
        ticket: r.ticket_code,
        pemohon: r.pemohon_nama,
        item: r.items.map((i) => `${i.nama} x${i.qty}`).join(", "),
        qty: r.items.reduce((a, b) => a + b.qty, 0),
        status: r.status,
      })),
    };
  },
  async getSupplyByTicket(ticket) {
    const r = mockDB.supplyRequests.find((x) => x.ticket_code === ticket);
    if (!r) throw new Error("Tiket tidak ditemukan");
    const order = ["pengajuan", "disetujui", "diproses", "selesai"];
    const idx = Math.max(0, order.indexOf(r.status));
    const steps = [
      { key: "pengajuan", label: "Pengajuan", done: idx >= 0 },
      { key: "disetujui", label: "Disetujui", done: idx >= 1 },
      { key: "diproses", label: "Diproses", done: idx >= 2 },
      { key: "selesai", label: "Selesai", done: idx >= 3 },
    ];
    return {
      ticket: r.ticket_code,
      type: "supply",
      pemohon: r.pemohon_nama,
      fungsi: r.fungsi,
      wa: r.wa,
      catatan: r.catatan,
      items: r.items,
      status: r.status,
      steps,
      created_at: r.created_at,
      staff_name: r.staff_name,
    };
  },

  // TICKET TYPE LOOKUP
  async getTicket(code) {
    if (mockDB.borrows.some((b) => b.ticket_code === code))
      return { code, type: "borrow" };
    if (mockDB.supplyRequests.some((s) => s.ticket_code === code))
      return { code, type: "supply" };
    return { code, type: "unknown" };
  },

  async notifyWA({ to, text }) {
    console.log("[MOCK WA]", to, text);
    return { ok: true, provider: "mock" };
  },
  async approveBorrow() {
    return { ok: true };
  },
  async remindDue() {
    return { ok: true, count: 0, tickets: [] };
  },
  async markOverdue() {
    return { ok: true, count: 0, tickets: [] };
  },
};

// ----------------------- REAL (untuk nanti) -----------------------
const real = {
  async getAssets(params) {
    const { data } = await http.get("/assets", { params });
    return data;
  },
  async getAssetReservations(asset_id, params) {
    const { data } = await http.get(`/assets/${asset_id}/reservations`, {
      params,
    });
    return data;
  },
  async checkAssetConflict(asset_id, start, end) {
    const { data } = await http.get(`/assets/${asset_id}/conflict`, {
      params: { start, end },
    });
    return data;
  },
  async createBorrow(payload) {
    const { data } = await http.post("/borrows", payload);
    return data;
  },
  async listBorrows() {
    const { data } = await http.get("/borrows");
    return data;
  },
  async getBorrowByTicket(ticket) {
    const { data } = await http.get(`/borrows/${ticket}`);
    return data;
  },

  async getSupplies(params) {
    const { data } = await http.get("/supplies", { params });
    return data;
  },
  async createSupplyRequest(payload) {
    const { data } = await http.post("/supply-requests", payload);
    return data;
  },
  async listSupplyRequests() {
    const { data } = await http.get("/supply-requests");
    return data;
  },
  async getSupplyByTicket(ticket) {
    const { data } = await http.get(`/supply-requests/${ticket}`);
    return data;
  },

  async getTicket(code) {
    const { data } = await http.get(`/tickets/${code}`);
    return data;
  },

  async notifyWA(payload) {
    const { data } = await http.post("/notify/wa", payload);
    return { ...data, provider: "real" };
  },
  async approveBorrow(ticket) {
    const { data } = await http.post("/borrows/approve", { ticket });
    return data;
  },
  async remindDue(today) {
    const { data } = await http.post("/borrows/remind-due", { today });
    return data;
  },
  async markOverdue(today) {
    const { data } = await http.post("/borrows/mark-overdue", { today });
    return data;
  },
};

// ----------------------- WRAPPER -----------------------
function wrap(realFn, mockFn) {
  return async (...args) => {
    if (preferMock) return mockFn(...args);
    try {
      return await realFn(...args);
    } catch (e) {
      if (isConnErr(e)) {
        console.warn("[API offline] fallback to mock");
        return mockFn(...args);
      }
      throw e;
    }
  };
}

export const api = {
  // borrow
  getAssets: wrap(real.getAssets, mock.getAssets),
  getAssetReservations: wrap(
    real.getAssetReservations,
    mock.getAssetReservations
  ),
  checkAssetConflict: wrap(real.checkAssetConflict, mock.checkAssetConflict),
  createBorrow: wrap(real.createBorrow, mock.createBorrow),
  listBorrows: wrap(real.listBorrows, mock.listBorrows),
  getBorrowByTicket: wrap(real.getBorrowByTicket, mock.getBorrowByTicket),

  // supply
  getSupplies: wrap(real.getSupplies, mock.getSupplies),
  createSupplyRequest: wrap(real.createSupplyRequest, mock.createSupplyRequest),
  listSupplyRequests: wrap(real.listSupplyRequests, mock.listSupplyRequests),
  getSupplyByTicket: wrap(real.getSupplyByTicket, mock.getSupplyByTicket),

  // ticket lookup (auto route)
  getTicket: wrap(real.getTicket, mock.getTicket),

  // misc
  notifyWA: wrap(real.notifyWA, mock.notifyWA),
  approveBorrow: wrap(real.approveBorrow, mock.approveBorrow),
  remindDue: wrap(real.remindDue, mock.remindDue),
  markOverdue: wrap(real.markOverdue, mock.markOverdue),
};
