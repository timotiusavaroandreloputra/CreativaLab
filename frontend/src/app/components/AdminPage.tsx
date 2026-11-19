import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  BAYAR_LABEL,
  BAYAR_ORDER,
  DP_RATE,
  PROYEK_LABEL,
  PROYEK_ORDER,
  canProyek,
  diterima,
  resetOrders,
  rupiah,
  setBayar,
  setNominal,
  setProyek,
  tgl,
  useOrders,
} from "./Orderstore";
import type { Bayar, Order } from "./Orderstore";
import WaButton from "./WaButton";

/* ================================================================== */
/*  PANEL ADMIN (prototype)                                            */
/*  Alamat: /admin  (tidak ada tombol atau tautan ke halaman ini;      */
/*  admin harus mengetik URL-nya sendiri).                             */
/*  Pesanan datang dari form /pilih-paket lewat Orderstore.ts, jadi    */
/*  pesanan baru langsung muncul di sini dengan status "Menunggu       */
/*  pembayaran". Awalnya kosong: tidak ada data contoh.                */
/*                                                                     */
/*  CATATAN KEAMANAN: ini PROTOTYPE front-end.                         */
/*  Login di bawah hanya untuk demo (username dan password tertulis    */
/*  di kode, jadi bukan keamanan sungguhan). Di sistem produksi,       */
/*  login dan pembagian hak akses harus dicek di server (back-end).    */
/* ================================================================== */

// ----- Akun demo (ganti sesukamu) -----
const ADMIN_USER = "admin";
const ADMIN_PASS = "creativa123";
const AUTH_KEY = "creativa-admin-auth";

/* ----- Palet (satu tempat, supaya konsisten) -----
   ink    #211B18  teks utama & tombol utama (cokelat-hitam, senada logo)
   muted  #6F6761  teks sekunder
   line   #E6E2DD  garis pemisah & border
   paper  #F7F6F4  latar halaman
   Status pembayaran hanya dibedakan lewat titik kecil berwarna,
   bukan blok warna, supaya halaman tetap tenang. */
const DOT: Record<Bayar, string> = {
  pending: "bg-amber-500",
  dp: "bg-sky-500",
  lunas: "bg-emerald-500",
};

const SELECT_CLS =
  "h-9 rounded-lg border border-[#E6E2DD] bg-white px-3 text-[13px] font-medium text-[#211B18] outline-none cursor-pointer hover:border-[#C9C4BD] disabled:cursor-not-allowed disabled:opacity-60";

const INPUT_CLS =
  "h-10 w-full rounded-lg border border-[#E6E2DD] bg-white px-3 text-[14px] text-[#211B18] outline-none transition-colors placeholder:text-[#9A928B] hover:border-[#C9C4BD] focus:border-[#211B18]";

const BTN_PRIMARY =
  "h-10 cursor-pointer rounded-lg bg-[#211B18] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#3a2f2a]";

const NEXT_ACTION_CLS =
  "mt-1.5 block cursor-pointer text-[12px] font-semibold text-[#211B18] underline underline-offset-2 hover:no-underline";

const FOCUS_CSS = `
.adm button:focus-visible, .adm input:focus-visible, .adm select:focus-visible, .adm summary:focus-visible, .adm a:focus-visible {
  outline: 2px solid #211B18; outline-offset: 2px;
}
.adm summary::-webkit-details-marker { display: none; }
`;

/* ---------------- Halaman ---------------- */

export default function AdminPage() {
  const [authed, setAuthed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(AUTH_KEY) === "1";
    } catch {
      return false;
    }
  });

  // Halaman ini tidak boleh muncul di mesin pencari
  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Admin @CreativaLab";
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex,nofollow";
    document.head.appendChild(meta);

    const id = "font-open-sans";
    if (!document.getElementById(id)) {
      const link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href = "https://fonts.googleapis.com/css2?family=Open+Sans:wght@300;400;600;700&display=swap";
      document.head.appendChild(link);
    }
    return () => {
      document.title = prevTitle;
      meta.parentNode?.removeChild(meta);
    };
  }, []);

  const login = () => {
    try {
      sessionStorage.setItem(AUTH_KEY, "1");
    } catch {
      /* abaikan */
    }
    setAuthed(true);
  };
  const logout = () => {
    try {
      sessionStorage.removeItem(AUTH_KEY);
    } catch {
      /* abaikan */
    }
    setAuthed(false);
  };

  return (
    <div className="adm min-h-screen bg-[#F7F6F4] text-[#211B18]" style={{ fontFamily: "'Open Sans', sans-serif" }}>
      <style>{FOCUS_CSS}</style>
      {authed ? <Dashboard onLogout={logout} /> : <LoginView onSuccess={login} />}
    </div>
  );
}

/* ---------------- Logo (versi ringkas, tanpa kaca & bayangan) ---------------- */

// Logo untuk di dalam card login: kapsul dengan warna dan bayangan sendiri
// (kaca transparan tidak terlihat di atas card putih)
// Logo kecil untuk bar atas dashboard (datar, tanpa kaca dan bayangan)
/* ---------------- Logo ---------------- */

// Logo di dalam card login: kapsul dengan warna dan bayangan sendiri
// (kaca transparan tidak terlihat di atas card putih)
type LoginLogoVariant = "white" | "transparent" | "bubble";

// Logo di dalam card login. Ganti tampilannya lewat prop variant:
//   "bubble"      : kapsul putih menggembung, tanpa ekor (bawaan)
//   "white"       : kapsul putih bersih dengan garis tipis
//   "transparent" : tanpa warna latar, hanya garis tipis
function LoginLogo({ variant = "bubble" }: { variant?: LoginLogoVariant }) {
  const styles: Record<LoginLogoVariant, React.CSSProperties> = {
    white: {
      borderRadius: "32px 32px 32px 4px",
      background: "#FFFFFF",
      border: "1px solid #E6E2DD",
      boxShadow: "0 8px 20px -10px rgba(58,29,19,0.18)",
    },
    transparent: {
      borderRadius: "32px 32px 32px 4px",
      background: "transparent",
      border: "1px solid rgba(58,29,19,0.16)",
      boxShadow: "none",
    },
    // Putih murni, tetapi menggembung: tepi lebih redup, cincin tipis, kilau, bayangan bawah
    bubble: {
      borderRadius: "999px",
      background: "radial-gradient(130% 160% at 50% 38%, #FFFFFF 52%, #F3F0ED 100%)",
      border: "1px solid rgba(58,29,19,0.10)",
      boxShadow: [
        "inset 0 2px 2px rgba(255,255,255,1)",
        "inset 0 -9px 12px -7px rgba(58,29,19,0.13)",
        "inset 0 0 14px rgba(58,29,19,0.05)",
        "0 2px 4px rgba(58,29,19,0.06)",
        "0 16px 28px -14px rgba(58,29,19,0.32)",
      ].join(", "),
    },
  };

  return (
    <div className="relative flex h-[64px] items-center pl-[18px] pr-[24px]" style={styles[variant]}>
      {variant === "bubble" && (
        // kilau putih di kiri atas
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-[20px] top-[6px] h-[12px] w-[44%] rounded-full"
          style={{ background: "linear-gradient(180deg, #FFFFFF 0%, rgba(255,255,255,0) 100%)" }}
        />
      )}
      <span className="relative flex items-center gap-[12px]">
        <img
          src="/logo.png"
          alt="Logo Creativa Laboratorium"
          className="h-[40px] w-[40px] flex-shrink-0 object-contain"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
        <span className="flex flex-col leading-none text-[#3a1d13]" style={{ fontFamily: "'Cinzel', serif" }}>
          <span className="text-[22px] font-black tracking-[0.08em]">CREATIVA</span>
          <span className="-mt-[3px] pl-[0.28em] text-center text-[9px] tracking-[0.28em] text-[#3a1d13]/70">
            LABORATORIUM
          </span>
        </span>
      </span>
    </div>
  );
}

// Logo kecil di bar atas dashboard (datar, tanpa kaca dan bayangan)
function AdminLogo() {
  return (
    <div className="flex items-center gap-[10px]">
      <img
        src="/logo.png"
        alt="Logo Creativa Laboratorium"
        className="h-[34px] w-[34px] flex-shrink-0 object-contain"
        onError={(e) => {
          e.currentTarget.style.display = "none";
        }}
      />
      <span className="flex flex-col leading-none text-[#3a1d13]" style={{ fontFamily: "'Cinzel', serif" }}>
        <span className="text-[18px] font-black tracking-[0.08em]">CREATIVA</span>
        <span className="-mt-[2px] pl-[0.28em] text-center text-[7px] tracking-[0.28em] text-[#3a1d13]/70">
          LABORATORIUM
        </span>
      </span>
    </div>
  );
}
/* ---------------- Login ---------------- */

function LoginView({ onSuccess }: { onSuccess: () => void }) {
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [error, setError] = useState("");

  return (
    <main className="flex min-h-screen items-center justify-center px-5">
      <form
        className="w-full max-w-[360px] rounded-[14px] border border-[#E6E2DD] bg-white p-8"
        onSubmit={(e) => {
          e.preventDefault();
          if (user.trim() === ADMIN_USER && pass === ADMIN_PASS) {
            onSuccess();
          } else {
            setError("Username atau kata sandi salah. Periksa lagi lalu coba masuk.");
          }
        }}
      >
        <div className="flex justify-center">
 
<LoginLogo variant="bubble" />
</div>

        <label className="mt-8 block text-[13px] font-semibold" htmlFor="adm-user">
          Username
        </label>
        <input
          id="adm-user"
          autoComplete="username"
          value={user}
          onChange={(e) => setUser(e.target.value)}
          className={`${INPUT_CLS} mt-1.5`}
        />

        <label className="mt-4 block text-[13px] font-semibold" htmlFor="adm-pass">
          Kata sandi
        </label>
        <input
          id="adm-pass"
          type="password"
          autoComplete="current-password"
          value={pass}
          onChange={(e) => setPass(e.target.value)}
          className={`${INPUT_CLS} mt-1.5`}
        />
        {error && (
          <p role="alert" className="mt-3 text-[13px] text-red-700">
            {error}
          </p>
        )}
        <button type="submit" className={`${BTN_PRIMARY} mt-6 w-full`}>
          Masuk
        </button>
      </form>
    </main>
  );
}

/* ---------------- Dashboard ---------------- */

type Stats = {
  pendingCount: number;
  pendingSum: number;
  working: number;
  done: number;
  received: number;
  total: number;
};

function Dashboard({ onLogout }: { onLogout: () => void }) {
  const orders = useOrders();
  const [filter, setFilter] = useState<"semua" | Bayar>("semua");
  const [q, setQ] = useState("");
  const [showRules, setShowRules] = useState(false);

  const stats = useMemo<Stats>(() => {
    const pending = orders.filter((o) => o.bayar === "pending" && o.nominal > 0);
    return {
      pendingCount: orders.filter((o) => o.bayar === "pending").length,
      pendingSum: pending.reduce((s, o) => s + o.nominal, 0),
      working: orders.filter((o) => o.proyek === "dikerjakan" || o.proyek === "revisi").length,
      done: orders.filter((o) => o.proyek === "selesai").length,
      received: orders.reduce((s, o) => s + diterima(o), 0),
      total: orders.reduce((s, o) => s + o.nominal, 0),
    };
  }, [orders]);

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return orders
      .filter((o) => (filter === "semua" ? true : o.bayar === filter))
      .filter((o) =>
        term ? `${o.id} ${o.klien} ${o.email} ${o.perusahaan} ${o.paket}`.toLowerCase().includes(term) : true
      )
      .slice()
      .sort((a, b) => (a.tanggal !== b.tanggal ? (a.tanggal < b.tanggal ? 1 : -1) : a.id < b.id ? 1 : -1));
  }, [orders, filter, q]);

  const clearAll = () => {
    if (window.confirm("Hapus semua pesanan? Tindakan ini tidak bisa dibatalkan.")) {
      resetOrders();
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 pb-20 pt-5 sm:px-8 sm:pt-7">
      {/* Bar atas: logo kecil di kiri, aksi sekunder di kanan */}
      <header className="flex items-center justify-between gap-3">
        <AdminLogo />
                <div className="flex items-center gap-1 md:gap-2">
          {/* Desktop: tombol langsung */}
          <button
            type="button"
            disabled={orders.length === 0}
            onClick={clearAll}
            className="hidden h-9 cursor-pointer items-center rounded-lg border border-[#E6E2DD] px-3 text-[13px] font-semibold text-red-700 transition-colors hover:border-red-200 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[#E6E2DD] disabled:hover:bg-transparent md:inline-flex"
          >
            Hapus semua pesanan
          </button>

          {/* Mobile: menu titik tiga (ruang sempit) */}
          <div className="md:hidden">
            <MoreMenu disabled={orders.length === 0} onClear={clearAll} />
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="h-9 cursor-pointer rounded-lg px-3 text-[13px] font-semibold transition-colors hover:bg-black/5"
          >
            Keluar
          </button>
        </div>
      </header>

      {/* Ringkasan: satu panel, empat sel dipisah garis tipis */}
      <StatStrip stats={stats} />

      {/* Daftar pesanan */}
      <div className="mt-10 flex items-center gap-2">
        <h1 className="text-[18px] font-semibold">Pesanan</h1>
        <button
          type="button"
          onClick={() => setShowRules((v) => !v)}
          aria-expanded={showRules}
          aria-label="Aturan alur pesanan"
          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#6F6761] transition-colors hover:bg-black/5"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.3" />
            <path d="M8 7.2v3.6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
            <circle cx="8" cy="5" r="0.8" fill="currentColor" />
          </svg>
        </button>
      </div>

            {showRules && (
        <p className="mt-3 rounded-lg border border-[#E6E2DD] bg-white px-4 py-3 text-[12.5px] leading-relaxed text-[#6F6761]">
          Aturan alur: pengerjaan (Dikerjakan, Revisi) hanya bisa dimulai setelah uang muka masuk, dan
          Serah terima atau Selesai membutuhkan status Lunas. Data tersimpan di browser ini saja.
        </p>
      )}

      {/* Filter + pencarian */}
      <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div
          className="-mx-4 flex gap-1 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
          role="tablist"
          aria-label="Filter pembayaran"
        >
          {(["semua", ...BAYAR_ORDER] as const).map((k) => {
            const count = k === "semua" ? orders.length : orders.filter((o) => o.bayar === k).length;
            const on = filter === k;
            return (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setFilter(k)}
                className={`h-9 shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-3 text-[13px] font-semibold transition-colors ${
                  on ? "bg-[#211B18] text-white" : "text-[#6F6761] hover:bg-black/5"
                }`}
              >
                {k === "semua" ? "Semua" : BAYAR_LABEL[k]}
                <span className={`ml-1.5 font-normal tabular-nums ${on ? "text-white/70" : "text-[#9A928B]"}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-[280px]">
          <svg
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#9A928B]"
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="7" cy="7" r="4.8" stroke="currentColor" strokeWidth="1.4" />
            <path d="M10.6 10.6L14 14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari ID, klien, atau paket"
            aria-label="Cari pesanan"
            className={`${INPUT_CLS} pl-9`}
          />
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState none={orders.length === 0} />
      ) : (
        <>
          {/* Desktop: tabel */}
          <div className="mt-4 hidden overflow-hidden rounded-[14px] border border-[#E6E2DD] bg-white md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1100px] border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[#E6E2DD] text-[12.5px] text-[#6F6761]">
                    <th className="px-5 py-3 font-semibold">Pesanan</th>
                    <th className="px-5 py-3 font-semibold">Klien</th>
                    <th className="px-5 py-3 font-semibold">Paket</th>
                    <th className="px-5 py-3 text-right font-semibold">Nominal</th>
                    <th className="px-5 py-3 font-semibold">Pembayaran</th>
                    <th className="px-5 py-3 font-semibold">Status proyek</th>
                    <th className="px-5 py-3 font-semibold">Hubungi</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((o) => (
                    <OrderRow key={o.id} o={o} />
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile: satu daftar, baris dipisah garis tipis */}
          <ul className="mt-4 divide-y divide-[#E6E2DD] overflow-hidden rounded-[14px] border border-[#E6E2DD] bg-white md:hidden">
            {rows.map((o) => (
              <OrderItem key={o.id} o={o} />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

/* ---------------- Bagian-bagian kecil ---------------- */

function StatStrip({ stats }: { stats: Stats }) {
  return (
    <section
      aria-label="Ringkasan"
      className="mt-6 grid grid-cols-2 overflow-hidden rounded-[14px] border border-[#E6E2DD] bg-white lg:grid-cols-4"
    >
      <StatCell
        label="Menunggu bayar"
        value={String(stats.pendingCount)}
        note={`Tagihan ${rupiah(stats.pendingSum)}`}
        hot={stats.pendingCount > 0}
        cls="border-b border-r lg:border-b-0"
      />
      <StatCell
        label="Dikerjakan"
        value={String(stats.working)}
        note="Termasuk revisi"
        cls="border-b lg:border-b-0 lg:border-r"
      />
      <StatCell label="Selesai" value={String(stats.done)} note="Sudah diserahterimakan" cls="border-r" />
      <StatCell label="Uang masuk" value={rupiah(stats.received)} note={`dari ${rupiah(stats.total)}`} />
    </section>
  );
}

function StatCell({
  label,
  value,
  note,
  hot = false,
  cls = "",
}: {
  label: string;
  value: string;
  note: string;
  hot?: boolean;
  cls?: string;
}) {
  return (
    <div className={`min-w-0 border-[#E6E2DD] p-4 sm:p-5 ${cls}`}>
      <div className="flex items-center gap-1.5 text-[13px] text-[#6F6761]">
        {hot && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-500" />}
        <span className="truncate">{label}</span>
      </div>
      <div className="mt-1 truncate text-[22px] font-semibold leading-tight tabular-nums sm:text-[26px]">{value}</div>
      <div className="mt-1 truncate text-[12px] text-[#6F6761]">{note}</div>
    </div>
  );
}

// Menu titik tiga: tempat aksi berbahaya supaya tidak sejajar dengan tombol biasa
function MoreMenu({ disabled, onClear }: { disabled: boolean; onClear: () => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Menu lainnya"
        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg transition-colors hover:bg-black/5"
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
          <circle cx="3.5" cy="9" r="1.4" />
          <circle cx="9" cy="9" r="1.4" />
          <circle cx="14.5" cy="9" r="1.4" />
        </svg>
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-20 mt-1 w-[220px] rounded-xl border border-[#E6E2DD] bg-white p-1 shadow-[0_8px_24px_rgba(33,27,24,0.10)]"
        >
          <button
            type="button"
            role="menuitem"
            disabled={disabled}
            onClick={() => {
              setOpen(false);
              onClear();
            }}
            className="w-full cursor-pointer rounded-lg px-3 py-2 text-left text-[13px] font-semibold text-red-700 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
          >
            Hapus semua pesanan
          </button>
        </div>
      )}
    </div>
  );
}

function EmptyState({ none }: { none: boolean }) {
  return (
    <div className="px-6 py-16 text-center">
      <p className="text-[14px] font-semibold">{none ? "Belum ada pesanan" : "Tidak ada pesanan yang cocok"}</p>
      <p className="mt-1 text-[13px] text-[#6F6761]">
        {none ? "Pesanan dari form paket akan muncul di sini." : "Ubah filter atau kata kunci pencarian."}
      </p>
    </div>
  );
}

// Select status pembayaran dengan titik warna di kiri
function PayStatus({ o, full = false }: { o: Order; full?: boolean }) {
  const noPrice = o.nominal === 0;
  return (
    <div className={`relative ${full ? "w-full" : "inline-block"}`}>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute left-3 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full ${DOT[o.bayar]}`}
      />
      <select
        value={o.bayar}
        disabled={noPrice}
        onChange={(e) => setBayar(o.id, e.target.value as Bayar)}
        aria-label={`Status pembayaran ${o.id}`}
        className={`${SELECT_CLS} pl-7 ${full ? "w-full" : ""}`}
      >
        {BAYAR_ORDER.map((b) => (
          <option key={b} value={b}>
            {BAYAR_LABEL[b]}
          </option>
        ))}
      </select>
    </div>
  );
}

function ProyekSelect({ o, full = false }: { o: Order; full?: boolean }) {
  return (
    <select
      value={o.proyek}
      onChange={(e) => setProyek(o.id, e.target.value as Order["proyek"])}
      aria-label={`Status proyek ${o.id}`}
      className={`${SELECT_CLS} ${full ? "w-full" : ""}`}
    >
      {PROYEK_ORDER.map((p) => (
        <option key={p} value={p} disabled={!canProyek(o.bayar, p)}>
          {PROYEK_LABEL[p]}
        </option>
      ))}
    </select>
  );
}

// Langkah berikutnya untuk pembayaran (tombol teks kecil)
function NextPayAction({ o }: { o: Order }) {
  if (o.nominal === 0) return null;
  if (o.bayar === "pending") {
    return (
      <button type="button" onClick={() => setBayar(o.id, "dp")} className={NEXT_ACTION_CLS}>
        Tandai DP dibayar
      </button>
    );
  }
  if (o.bayar === "dp") {
    return (
      <button type="button" onClick={() => setBayar(o.id, "lunas")} className={NEXT_ACTION_CLS}>
        Tandai lunas
      </button>
    );
  }
  return null;
}

function WaitingHint({ o }: { o: Order }) {
  if (o.bayar !== "pending") return null;
  return (
    <div className="mt-1.5 text-[12px] text-amber-800">
      {o.nominal === 0 ? "Menunggu penawaran" : "Menunggu uang muka"}
    </div>
  );
}

function Money({ o }: { o: Order }) {
  if (o.nominal === 0) return <NominalInput id={o.id} />;
  return (
    <>
      <div className="text-[14px] font-semibold tabular-nums">{rupiah(o.nominal)}</div>
      <div className="text-[12px] text-[#6F6761] tabular-nums">DP {rupiah(Math.round(o.nominal * DP_RATE))}</div>
    </>
  );
}

/* ---------------- Mobile: satu pesanan ---------------- */

function OrderItem({ o }: { o: Order }) {
  const lbl = "mb-1 block text-[12px] text-[#6F6761]";
  return (
    <li className="px-4 py-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="truncate text-[14px] font-semibold">{o.klien}</div>
          <div className="truncate text-[13px] text-[#6F6761]">{o.perusahaan}</div>
        </div>
        <div className="shrink-0 text-right">
          <Money o={o} />
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-0.5 text-[12.5px] text-[#6F6761]">
        <span className="font-semibold text-[#211B18]">{o.paket}</span>
        <span>{o.id}</span>
        <span>{tgl(o.tanggal)}</span>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <span className={lbl}>Pembayaran</span>
          <PayStatus o={o} full />
          <NextPayAction o={o} />
        </div>
        <div>
          <span className={lbl}>Status proyek</span>
          <ProyekSelect o={o} full />
          <WaitingHint o={o} />
        </div>
      </div>

            <div className="mt-4">
        <WaButton o={o} />
      </div>
      <details className="mt-3">
        <summary className="cursor-pointer list-none text-[12.5px] font-semibold text-[#6F6761] hover:text-[#211B18]">
          Detail kontak
        </summary>
        <div className="mt-2 space-y-1 rounded-lg bg-[#F7F6F4] px-3 py-3 text-[12.5px] text-[#6F6761]">
          <div className="break-all">{o.email}</div>
          <div>{o.telepon}</div>
          {o.masalah && <div className="pt-1 italic">{o.masalah}</div>}
        </div>
      </details>
    </li>
  );
}


/* ---------------- Desktop: satu baris tabel ---------------- */

function OrderRow({ o }: { o: Order }) {
  return (
    <tr className="border-b border-[#E6E2DD] align-top last:border-b-0">
      <td className="whitespace-nowrap px-5 py-4">
        <div className="font-semibold">{o.id}</div>
        <div className="text-[12px] text-[#6F6761]">{tgl(o.tanggal)}</div>
      </td>
      <td className="max-w-[280px] px-5 py-4">
        <div className="font-semibold">{o.klien}</div>
        <div className="text-[12px] text-[#6F6761]">{o.perusahaan}</div>
        <div className="text-[12px] text-[#6F6761]">
          {o.email} / {o.telepon}
        </div>
        {o.masalah && (
          <div className="mt-1 line-clamp-2 text-[12px] italic text-[#6F6761]" title={o.masalah}>
            {o.masalah}
          </div>
        )}
      </td>
      <td className="px-5 py-4">{o.paket}</td>
      <td className="whitespace-nowrap px-5 py-4 text-right">
        <Money o={o} />
      </td>
      <td className="px-5 py-4">
        <PayStatus o={o} />
        <NextPayAction o={o} />
      </td>
      <td className="px-5 py-4">
        <ProyekSelect o={o} />
        <WaitingHint o={o} />
      </td>
      <td className="whitespace-nowrap px-5 py-4">
        <WaButton o={o} />
      </td>
    </tr>
  );
}

// Untuk pesanan konsultasi (belum ada harga): admin mengisi nominal penawaran
function NominalInput({ id }: { id: string }) {
  const [v, setV] = useState("");
  const commit = () => {
    const n = parseInt(v.replace(/\D/g, ""), 10);
    if (n > 0) setNominal(id, n);
  };
  return (
    <div>
      <div className="text-[12px] text-amber-800">Menunggu penawaran</div>
      <input
        inputMode="numeric"
        value={v}
        onChange={(e) => setV(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") (e.target as HTMLInputElement).blur();
        }}
        placeholder="Isi nominal (Rp)"
        aria-label={`Nominal penawaran ${id}`}
        className="mt-1 h-9 w-[150px] rounded-lg border border-[#E6E2DD] bg-white px-3 text-right text-[13px] outline-none hover:border-[#C9C4BD] focus:border-[#211B18]"
      />
    </div>
  );
}