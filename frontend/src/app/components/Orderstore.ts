import { useSyncExternalStore } from "react";

/* ================================================================== */
/*  PENYIMPANAN PESANAN BERSAMA (prototype)                            */
/*  Dipakai oleh: form /pilih-paket, halaman /pesanan/:id, /admin.     */
/*  Data disimpan di localStorage browser, jadi demo hanya jalan di    */
/*  browser yang sama (tab lain di browser yang sama ikut tersinkron). */
/*  Versi produksi: ganti isi file ini dengan panggilan ke API         */
/*  back-end + database; komponen lain tidak perlu diubah.             */
/*                                                                     */
/*  PEMBAYARAN (simulasi): startPayment() di bawah hanya MEMBUAT kode  */
/*  palsu di browser. Saat sudah punya back-end + payment gateway,     */
/*  ganti isi startPayment() dengan request ke server kamu (server     */
/*  yang memanggil Midtrans/Xendit dan mengembalikan nomor VA / QR).   */
/* ================================================================== */

export type Bayar = "pending" | "dp" | "lunas";
export type Proyek = "belum" | "dikerjakan" | "revisi" | "serah_terima" | "selesai";
export type Jenis = "company-profile" | "e-commerce" | "marketplace" | "custom" | "konsultasi";

export type Metode = "qris" | "ewallet" | "va" | "store";
export type Tahap = "dp" | "lunas";

/** Percobaan pembayaran yang sedang aktif untuk sebuah pesanan. */
export type Pembayaran = {
  tahap: Tahap; // dp = uang muka, lunas = pelunasan
  metode: Metode;
  channel: string; // kunci channel, mis. "bca", "dana", "alfamart"
  kode: string; // nomor VA / kode bayar / nomor referensi
  nominal: number; // jumlah yang harus dibayar pada tahap ini
  dibuat: string; // ISO datetime
  kadaluarsa: string; // ISO datetime
};

export type Order = {
  id: string;
  klien: string;
  email: string;
  telepon: string;
  perusahaan: string;
  jabatan: string;
  punyaWebsite: "sudah" | "belum" | "";
  urlWebsite: string;
  masalah: string;
  jenis: Jenis;
  rencanaBayar?: "dp" | "lunas"; // pilihan klien saat memesan (opsional)
  paket: string; // label tampilan, mis. "Company Profile - Business"
  nominal: number; // 0 = menunggu penawaran
  tanggal: string; // YYYY-MM-DD
  bayar: Bayar;
  proyek: Proyek;
  pembayaran?: Pembayaran; // ada kalau klien sudah memilih metode bayar
};

export type NewOrder = Omit<Order, "id" | "tanggal" | "bayar" | "proyek" | "pembayaran">;

export const DP_RATE = 0.5; // uang muka 50% (sama dengan asumsi di laporan)
export const MASA_BAYAR_HARI = 1; // kode berlaku sampai 23:59 WIB, N hari setelah dibuat (1 = besok malam)

export const BAYAR_LABEL: Record<Bayar, string> = {
  pending: "Menunggu pembayaran",
  dp: "DP dibayar",
  lunas: "Lunas",
};
export const BAYAR_ORDER: Bayar[] = ["pending", "dp", "lunas"];

export const PROYEK_LABEL: Record<Proyek, string> = {
  belum: "Belum dimulai",
  dikerjakan: "Dikerjakan",
  revisi: "Revisi",
  serah_terima: "Serah terima",
  selesai: "Selesai",
};
export const PROYEK_ORDER: Proyek[] = ["belum", "dikerjakan", "revisi", "serah_terima", "selesai"];

// Aturan alur (sesuai laporan):
// - pengerjaan (Dikerjakan, Revisi) baru boleh setelah uang muka masuk
// - Serah terima dan Selesai membutuhkan pelunasan
export const canProyek = (b: Bayar, p: Proyek) =>
  p === "belum" ? true : p === "dikerjakan" || p === "revisi" ? b !== "pending" : b === "lunas";

export const rupiah = (n: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);

export const tgl = (iso: string) =>
  new Date(iso + "T00:00:00").toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });

export const dpAmount = (o: Pick<Order, "nominal">) => Math.round(o.nominal * DP_RATE);
export const diterima = (o: Pick<Order, "nominal" | "bayar">) =>
  o.bayar === "lunas" ? o.nominal : o.bayar === "dp" ? Math.round(o.nominal * DP_RATE) : 0;

/** Jumlah yang harus dibayar sekarang: DP kalau belum bayar, sisanya kalau sudah DP, 0 kalau lunas. */
export const tagihan = (o: Pick<Order, "nominal" | "bayar">) =>
  o.nominal <= 0
    ? 0
    : o.bayar === "pending"
    ? Math.round(o.nominal * DP_RATE)
    : o.bayar === "dp"
    ? o.nominal - Math.round(o.nominal * DP_RATE)
    : 0;

/* ---------------- Penyimpanan ---------------- */

const KEY = "creativa-orders-v2";
const EVENT = "creativa-orders-changed";

// Keadaan awal: tidak ada pesanan. Pesanan hanya berasal dari form /pilih-paket.
const EMPTY: Order[] = [];

let cacheRaw: string | null | undefined = undefined;
let cacheVal: Order[] = EMPTY;

function read(): Order[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    raw = null;
  }
  if (raw === cacheRaw) return cacheVal;
  cacheRaw = raw;
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        cacheVal = parsed as Order[];
        return cacheVal;
      }
    } catch {
      /* data rusak: mulai dari kosong */
    }
  }
  cacheVal = EMPTY;
  return cacheVal;
}

function write(list: Order[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* penyimpanan tidak tersedia */
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === KEY) cb();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(EVENT, cb);
  };
}

/** Daftar pesanan yang selalu mengikuti penyimpanan (termasuk dari tab lain). */
export function useOrders(): Order[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function getOrder(id: string): Order | undefined {
  return read().find((o) => o.id === id);
}

function todayISO() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Membuat pesanan baru: status awal selalu Menunggu pembayaran, proyek Belum dimulai. */
export function addOrder(input: NewOrder): Order {
  const list = read();
  const t = todayISO();
  const prefix = `CL-${t.slice(2, 4)}${t.slice(5, 7)}`;
  const seq =
    Math.max(
      0,
      ...list
        .filter((o) => o.id.startsWith(prefix + "-"))
        .map((o) => parseInt(o.id.slice(prefix.length + 1), 10) || 0)
    ) + 1;
  const order: Order = {
    ...input,
    id: `${prefix}-${String(seq).padStart(3, "0")}`,
    tanggal: t,
    bayar: "pending",
    proyek: "belum",
  };
  write([order, ...list]);
  return order;
}

export function updateOrder(id: string, fn: (o: Order) => Order) {
  write(read().map((o) => (o.id === id ? fn(o) : o)));
}

export function setBayar(id: string, next: Bayar) {
  updateOrder(id, (o) => {
    let proyek = o.proyek;
    if (!canProyek(next, proyek)) proyek = next === "pending" ? "belum" : "dikerjakan";
    // status bayar berubah: kode pembayaran lama tidak berlaku lagi
    return { ...o, bayar: next, proyek, pembayaran: undefined };
  });
}

export function setProyek(id: string, next: Proyek) {
  updateOrder(id, (o) => (canProyek(o.bayar, next) ? { ...o, proyek: next } : o));
}

export function setNominal(id: string, nominal: number) {
  if (nominal > 0) updateOrder(id, (o) => ({ ...o, nominal }));
}

/** Hapus semua pesanan (kosongkan penyimpanan). */
export function resetOrders() {
  write([]);
}

/* ---------------- Pembayaran (SIMULASI) ---------------- */

const digits = (n: number) =>
  Array.from({ length: n }, () => Math.floor(Math.random() * 10)).join("");

function buatKode(metode: Metode): string {
  if (metode === "va") return "8" + digits(15); // 16 digit
  if (metode === "store") return "CL" + digits(10);
  if (metode === "qris") return "QR" + digits(12);
  return "EW" + digits(10);
}

/** Pukul 23:59:59 WIB, `hari` hari setelah tanggal `dari` (0 = hari ini). Tidak tergantung zona waktu browser. */
function akhirHariWIB(dari: Date, hari: number): Date {
  const ymd = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(dari); // YYYY-MM-DD
  const [y, m, d] = ymd.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + hari));
  const p = (n: number) => String(n).padStart(2, "0");
  return new Date(`${t.getUTCFullYear()}-${p(t.getUTCMonth() + 1)}-${p(t.getUTCDate())}T23:59:59+07:00`);
}

/**
 * Klien memilih metode bayar -> dibuatkan kode pembayaran (palsu, hanya demo).
 * Nanti, saat sudah ada back-end: kirim { orderId, metode, channel } ke server,
 * server memanggil payment gateway, lalu simpan balasannya (nomor VA / QR / URL).
 */
export function startPayment(id: string, metode: Metode, channel: string, lunasSekaligus = false) {
  const o = read().find((x) => x.id === id);
  if (!o) return;
  // lunasSekaligus: klien belum membayar apa pun tapi langsung mau membayar penuh
  const penuh = lunasSekaligus && o.bayar === "pending";
  const jumlah = penuh ? o.nominal : tagihan(o);
  if (jumlah <= 0) return;
  const now = new Date();
  const exp = akhirHariWIB(now, MASA_BAYAR_HARI);
  const pembayaran: Pembayaran = {
    tahap: o.bayar === "pending" && !penuh ? "dp" : "lunas",
    metode,
    channel,
    kode: buatKode(metode),
    nominal: jumlah,
    dibuat: now.toISOString(),
    kadaluarsa: exp.toISOString(),
  };
  updateOrder(id, (x) => ({ ...x, pembayaran }));
}

/** Klien mau ganti metode: buang kode yang aktif. */
export function cancelPayment(id: string) {
  updateOrder(id, (x) => ({ ...x, pembayaran: undefined }));
}