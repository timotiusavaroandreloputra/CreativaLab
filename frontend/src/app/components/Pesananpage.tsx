import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import {
  BAYAR_LABEL,
  PROYEK_LABEL,
  cancelPayment,
  dpAmount,
  rupiah,
  setBayar,
  startPayment,
  tagihan,
  tgl,
  useOrders,
} from "./Orderstore";
import type { Bayar, Metode, Order } from "./Orderstore";
import InvoiceView from "./Invoiceview";

const BAYAR_CLS: Record<Bayar, string> = {
  pending: "bg-amber-100 text-amber-900 border-amber-300",
  dp: "bg-sky-100 text-sky-900 border-sky-300",
  lunas: "bg-emerald-100 text-emerald-900 border-emerald-300",
};

/* ------------------------------------------------------------------ */
/*  DAFTAR METODE PEMBAYARAN                                           */
/*  Mau tambah / hapus bank atau channel? Cukup ubah daftar di bawah.  */
/* ------------------------------------------------------------------ */

type Channel = { key: string; label: string };
type Group = { metode: Metode; title: string; hint: string; channels: Channel[] };

const GROUPS: Group[] = [
  {
    metode: "qris",
    title: "QRIS",
    hint: "Scan kode QR dengan aplikasi bank atau e-wallet apa pun.",
    channels: [{ key: "qris", label: "QRIS" }],
  },
  {
    metode: "ewallet",
    title: "E-Wallet",
    hint: "Bayar lewat aplikasi e-wallet.",
    channels: [{ key: "dana", label: "DANA" }],
  },
  {
    metode: "va",
    title: "Virtual Account",
    hint: "Transfer ke nomor virtual account bank pilihanmu.",
    channels: [
      { key: "maybank", label: "Maybank" },
      { key: "bri", label: "BRI (BRIVA)" },
      { key: "mandiri", label: "Mandiri" },
      { key: "permata", label: "Permata" },
      { key: "cimb", label: "CIMB Niaga" },
      { key: "bni", label: "BNI" },
      { key: "bca", label: "BCA" },
      { key: "danamon", label: "Danamon" },
      { key: "bsi", label: "BSI" },
    ],
  },
  {
    metode: "store",
    title: "Convenience Store",
    hint: "Bayar tunai di kasir gerai terdekat.",
    channels: [
      { key: "alfamart", label: "Alfamart" },
      { key: "indomaret", label: "Indomaret" },
    ],
  },
];

const findGroup = (m: Metode) => GROUPS.find((g) => g.metode === m)!;
const channelLabel = (m: Metode, key: string) =>
  findGroup(m).channels.find((c) => c.key === key)?.label ?? key;

const waktu = (iso: string) => {
  const d = new Date(iso);
  const tanggal = d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  });
  const jam = d
    .toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Jakarta" })
    .replace(".", ":");
  return `${tanggal}, ${jam} WIB`;
};

/* ------------------------------------------------------------------ */
/*  Tahapan pesanan                                                    */
/* ------------------------------------------------------------------ */

type StepState = "done" | "current" | "todo";

function buildSteps(o: Order): { title: string; note: string; state: StepState }[] {
  const working = o.proyek === "dikerjakan" || o.proyek === "revisi";
  const handover = o.proyek === "serah_terima" || o.proyek === "selesai";
  const lunasPlan = o.rencanaBayar === "lunas"; // klien memilih bayar lunas di form
  const dp = dpAmount(o);

  // ----- Rencana: bayar lunas sekaligus (tanpa langkah uang muka / pelunasan terpisah) -----
  if (lunasPlan) {
    return [
      {
        title: "Pesanan diterima",
        note: "Data kamu sudah masuk ke tim Creativa.",
        state: "done",
      },
      {
        title: "Pembayaran lunas",
        note:
          o.nominal <= 0
            ? "Menunggu penawaran harga dari tim kami."
            : o.bayar === "pending"
            ? `${rupiah(o.nominal)}. Pilih metode pembayaran di bagian Pembayaran di atas.`
            : o.bayar === "dp"
            ? `${rupiah(dp)} sudah diterima, sisa ${rupiah(o.nominal - dp)} belum dibayar.`
            : `${rupiah(o.nominal)} sudah diterima.`,
        state: o.bayar === "lunas" ? "done" : "current",
      },
      {
        title: "Pengerjaan website",
        note: "Desain, pembangunan, dan revisi. Dimulai setelah pembayaran lunas masuk.",
        state: handover ? "done" : working ? "current" : "todo",
      },
      {
        title: "Serah terima",
        note: "Website diserahkan setelah pengerjaan selesai.",
        state: o.proyek === "selesai" ? "done" : o.proyek === "serah_terima" ? "current" : "todo",
      },
    ];
  }

  // ----- Rencana: uang muka 50% lalu pelunasan -----
  return [
    {
      title: "Pesanan diterima",
      note: "Data kamu sudah masuk ke tim Creativa.",
      state: "done",
    },
    {
      title: o.bayar === "lunas" ? "Pembayaran lunas" : "Uang muka (50%)",
      note:
        o.nominal <= 0
          ? "Menunggu penawaran harga dari tim kami."
          : o.bayar === "pending"
          ? `${rupiah(dp)}. Pilih metode pembayaran di bagian Pembayaran di atas.`
          : o.bayar === "dp"
          ? `${rupiah(dp)} sudah diterima.`
          : `${rupiah(o.nominal)} sudah diterima.`,
      state: o.bayar !== "pending" ? "done" : "current",
    },
    {
      title: "Pengerjaan website",
      note: "Desain, pembangunan, dan revisi. Dimulai setelah uang muka masuk.",
      state: handover ? "done" : working ? "current" : "todo",
    },
    {
      title: "Pelunasan dan serah terima",
      note:
        o.bayar === "lunas"
          ? "Pelunasan sudah diterima. Website diserahkan setelah pengerjaan selesai."
          : "Website diserahkan setelah pembayaran lunas.",
      state: o.bayar === "lunas" && o.proyek === "selesai" ? "done" : handover || o.bayar === "lunas" ? "current" : "todo",
    },
  ];
}

/* ------------------------------------------------------------------ */
/*  QR simulasi (bukan QRIS asli, hanya pola acak dari kode)           */
/* ------------------------------------------------------------------ */

function FakeQr({ seed }: { seed: string }) {
  const N = 25;
  const cells = useMemo(() => {
    let h = 0;
    seed.split("").forEach((ch) => {
      h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    });
    const rnd = () => {
      h = (h * 1664525 + 1013904223) >>> 0;
      return h / 4294967296;
    };
    const inFinder = (x: number, y: number) =>
      (x < 8 && y < 8) || (x >= N - 8 && y < 8) || (x < 8 && y >= N - 8);
    const out: { x: number; y: number }[] = [];
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        if (inFinder(x, y)) continue;
        if (rnd() > 0.5) out.push({ x, y });
      }
    }
    return out;
  }, [seed]);

  const finder = (ox: number, oy: number) => (
    <g key={`${ox}-${oy}`}>
      <rect x={ox} y={oy} width={7} height={7} fill="#262626" />
      <rect x={ox + 1} y={oy + 1} width={5} height={5} fill="#fff" />
      <rect x={ox + 2} y={oy + 2} width={3} height={3} fill="#262626" />
    </g>
  );

  return (
    <svg
      viewBox={`-2 -2 ${N + 4} ${N + 4}`}
      className="h-[190px] w-[190px] rounded-[14px] border border-[#D4D4D4] bg-white"
      role="img"
      aria-label="Contoh kode QR (simulasi)"
    >
      <rect x={-2} y={-2} width={N + 4} height={N + 4} fill="#fff" />
      {cells.map((c) => (
        <rect key={`${c.x}-${c.y}`} x={c.x} y={c.y} width={1} height={1} fill="#262626" />
      ))}
      {finder(0, 0)}
      {finder(N - 7, 0)}
      {finder(0, N - 7)}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Kartu pembayaran                                                   */
/* ------------------------------------------------------------------ */

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`flex-none transition-transform duration-200 ${open ? "rotate-180" : ""}`}
      aria-hidden="true"
    >
      <path d="M3 6l5 5 5-5" />
    </svg>
  );
}

function CopyButton({ text }: { text: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setOk(true);
          window.setTimeout(() => setOk(false), 1600);
        } catch {
          /* clipboard tidak tersedia */
        }
      }}
      className="h-[32px] cursor-pointer rounded-full border border-[#D4D4D4] bg-white px-4 text-[12px] font-semibold transition-colors hover:bg-[#F3F3F3]"
    >
      {ok ? "Tersalin" : "Salin"}
    </button>
  );
}

function PaymentCard({ o, card }: { o: Order; card: string }) {
  const [open, setOpen] = useState<Metode | null>("qris");
  const [pick, setPick] = useState<{ metode: Metode; channel: string } | null>(null);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(t);
  }, []);

  // Pilihan DP / lunas diambil dari form pemesanan (rencanaBayar), bukan dipilih lagi di sini
  const lunasPenuh = o.bayar === "pending" && o.rencanaBayar === "lunas";
  const jumlah = lunasPenuh ? o.nominal : tagihan(o);
  const tahapLabel = o.bayar !== "pending" ? "Pelunasan" : lunasPenuh ? "Pembayaran lunas" : "Uang muka (50%)";
  const p = o.pembayaran;
  const labelTahap = (x: NonNullable<Order["pembayaran"]>) =>
    x.tahap === "dp" ? "Uang muka (50%)" : o.bayar === "pending" ? "Pembayaran lunas" : "Pelunasan";

  const demoBtn =
    "h-[38px] cursor-pointer rounded-full border border-dashed border-[#9A9A9A] bg-white px-5 text-[12.5px] font-semibold text-[#3F3F3F] transition-colors hover:bg-[#F3F3F3]";
  const mainBtn =
    "h-[42px] w-full cursor-pointer rounded-full bg-gradient-to-br from-[#7C7C7C] to-[#3F3F3F] text-[14px] font-bold text-white shadow-[0_3px_8px_rgba(0,0,0,0.18)] transition-colors hover:from-[#6E6E6E] hover:to-[#303030] disabled:cursor-not-allowed disabled:opacity-45";

  /* ---------- Tampilan 2: instruksi bayar ---------- */
  if (p) {
    const g = findGroup(p.metode);
    const ch = channelLabel(p.metode, p.channel);

    if (now > new Date(p.kadaluarsa).getTime()) {
      return (
        <div className={card}>
          <h2 className="text-[15px] font-semibold tracking-[0.02em]">Kode pembayaran kedaluwarsa</h2>
          <p className="mt-2 text-[12.5px] leading-relaxed text-[#6B6B6B]">
            Kode {g.title} {ch} untuk {labelTahap(p).toLowerCase()} ({rupiah(p.nominal)}) berlaku sampai{" "}
            {waktu(p.kadaluarsa)} dan sudah tidak bisa dipakai. Buat kode baru untuk melanjutkan.
          </p>
          <div className="mt-5">
            <button type="button" onClick={() => cancelPayment(o.id)} className={mainBtn}>
              Buat kode baru
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className={card}>
        <h2 className="text-[15px] font-semibold tracking-[0.02em]">Selesaikan pembayaran</h2>
        <p className="mt-1 text-[12.5px] text-[#6B6B6B]">
          {labelTahap(p)} · {g.title}
          {g.channels.length > 1 || g.metode === "ewallet" ? ` · ${ch}` : ""}
        </p>

        <div className="mt-4 rounded-[16px] border border-[#D9D9D9] bg-white px-5 py-4">
          <div className="text-[12px] text-[#6B6B6B]">Total yang dibayar</div>
          <div className="mt-0.5 text-[24px] font-light">{rupiah(p.nominal)}</div>
          <div className="mt-1 text-[12px] text-amber-800">Bayar sebelum {waktu(p.kadaluarsa)}</div>
        </div>

        <div className="mt-4 rounded-[16px] border border-[#D9D9D9] bg-white px-5 py-5">
          {p.metode === "qris" && (
            <div className="flex flex-col items-center text-center">
              <FakeQr seed={p.kode} />
              <p className="mt-3 text-[12.5px] leading-relaxed text-[#6B6B6B]">
                <br />
                <span className="text-[11.5px]">(QR simulasi, bukan QRIS asli)</span>
              </p>
            </div>
          )}

          {p.metode === "ewallet" && (
            <div>
              <div className="text-[12px] text-[#6B6B6B]">Nomor referensi {ch}</div>
              <div className="mt-1 flex flex-wrap items-center gap-3">
                <span className="text-[19px] font-semibold tracking-[0.04em]">{p.kode}</span>
                <CopyButton text={p.kode} />
              </div>
              <ol className="mt-4 list-decimal space-y-1 pl-5 text-[12.5px] leading-relaxed text-[#6B6B6B]">
                <li>Buka aplikasi {ch} di ponselmu.</li>
                <li>Pilih menu pembayaran dan konfirmasi tagihan Creativa.</li>
                <li>Cek nominal, lalu masukkan PIN {ch}.</li>
              </ol>
            </div>
          )}

          {p.metode === "va" && (
            <div>
              <div className="text-[12px] text-[#6B6B6B]">Nomor Virtual Account {ch}</div>
              <div className="mt-1 flex flex-wrap items-center gap-3">
                <span className="text-[19px] font-semibold tracking-[0.06em]">
                  {p.kode.replace(/(.{4})/g, "$1 ").trim()}
                </span>
                <CopyButton text={p.kode} />
              </div>
              <ol className="mt-4 list-decimal space-y-1 pl-5 text-[12.5px] leading-relaxed text-[#6B6B6B]">
                <li>Buka m-banking, internet banking, atau ATM {ch}.</li>
                <li>Pilih Transfer, lalu Virtual Account.</li>
                <li>Masukkan nomor di atas, cek nominal, dan konfirmasi.</li>
              </ol>
            </div>
          )}

          {p.metode === "store" && (
            <div>
              <div className="text-[12px] text-[#6B6B6B]">Kode pembayaran {ch}</div>
              <div className="mt-1 flex flex-wrap items-center gap-3">
                <span className="text-[19px] font-semibold tracking-[0.06em]">{p.kode}</span>
                <CopyButton text={p.kode} />
              </div>
              <ol className="mt-4 list-decimal space-y-1 pl-5 text-[12.5px] leading-relaxed text-[#6B6B6B]">
                <li>Datang ke kasir {ch} terdekat.</li>
                <li>Sebutkan atau tunjukkan kode pembayaran di atas.</li>
                <li>Bayar tunai sesuai nominal dan simpan struknya.</li>
              </ol>
            </div>
          )}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => cancelPayment(o.id)} className={demoBtn.replace("border-dashed", "border-solid")}>
            Ganti metode
          </button>
          <button type="button" onClick={() => setBayar(o.id, p.tahap === "lunas" ? "lunas" : "dp")} className={demoBtn}>
            Simulasi: saya sudah bayar
          </button>
        </div>
      </div>
    );
  }

  /* ---------- Tampilan 1: pilih metode ---------- */
  return (
    <div className={card}>
      <h2 className="text-[15px] font-semibold tracking-[0.02em]">Pembayaran</h2>
      <p className="mt-1 text-[12.5px] text-[#6B6B6B]">
        {tahapLabel}: <b className="text-[#262626]">{rupiah(jumlah)}</b>. Pilih metode pembayaran yang kamu mau.
      </p>


      <div className="mt-4 space-y-2.5">
        {GROUPS.map((g) => {
          const isOpen = open === g.metode;
          const chosen = pick && pick.metode === g.metode ? channelLabel(g.metode, pick.channel) : null;
          return (
            <div key={g.metode} className="overflow-hidden rounded-[16px] border border-[#D9D9D9] bg-white">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : g.metode)}
                className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-[#F7F7F7]"
              >
                <span className="text-[14px] font-semibold">{g.title}</span>
                <span className="flex items-center gap-3 text-[#6B6B6B]">
                  {chosen && (
                    <span className="rounded-full bg-[#EFEFEF] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#262626]">
                      {chosen}
                    </span>
                  )}
                  <Chevron open={isOpen} />
                </span>
              </button>

              {isOpen && (
                <div className="border-t border-[#E6E6E6] bg-[#F7F7F7] px-4 py-4">
                  <p className="text-[12px] text-[#6B6B6B]">{g.hint}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {g.channels.map((c) => {
                      const on = pick?.metode === g.metode && pick.channel === c.key;
                      return (
                        <button
                          key={c.key}
                          type="button"
                          aria-pressed={on}
                          onClick={() => setPick({ metode: g.metode, channel: c.key })}
                          className={`h-[36px] cursor-pointer rounded-full border px-4 text-[12.5px] font-semibold transition-colors ${
                            on
                              ? "border-transparent bg-gradient-to-br from-[#7C7C7C] to-[#3F3F3F] text-white"
                              : "border-[#D4D4D4] bg-white hover:bg-[#EFEFEF]"
                          }`}
                        >
                          {c.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <button
        type="button"
        disabled={!pick}
        onClick={() => pick && startPayment(o.id, pick.metode, pick.channel, lunasPenuh)}
        className={`${mainBtn} mt-5`}
      >
        {pick ? `Bayar ${rupiah(jumlah)}` : "Pilih metode pembayaran dulu"}
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Halaman                                                            */
/* ------------------------------------------------------------------ */

export default function PesananPage() {
  const { id = "" } = useParams();
  const orders = useOrders();
  const o = orders.find((x) => x.id === id);
  const [invoiceOpen, setInvoiceOpen] = useState(false);

  useEffect(() => {
    const fid = "font-open-sans";
    if (!document.getElementById(fid)) {
      const link = document.createElement("link");
      link.id = fid;
      link.rel = "stylesheet";
      link.href = "https://fonts.googleapis.com/css2?family=Open+Sans:wght@300;400;600;700&display=swap";
      document.head.appendChild(link);
    }
  }, []);

  const card =
    "mx-auto w-full max-w-[640px] rounded-[24px] border border-[#D9D9D9] bg-[#FAFAFA] px-6 py-6 text-[#262626] shadow-[0_8px_24px_rgba(0,0,0,0.08)]";
  const btn =
    "inline-flex h-[40px] items-center justify-center rounded-full bg-gradient-to-br from-[#7C7C7C] to-[#3F3F3F] px-6 text-[13px] font-bold text-white no-underline shadow-[0_3px_8px_rgba(0,0,0,0.18)] transition-colors hover:from-[#6E6E6E] hover:to-[#303030]";

  // Kartu bayar muncul untuk: DP (belum bayar) dan pelunasan (setelah DP, saat serah terima)
  const perluBayar =
    !!o && o.nominal > 0 && (o.bayar === "pending" ||
      (o.bayar === "dp" && (o.rencanaBayar === "lunas" || o.proyek === "serah_terima")));

  return (
    <section
      className="min-h-[70vh] w-full px-6 pb-20 pt-[110px] lg:pt-[150px]"
      style={{
        fontFamily: "'Open Sans', sans-serif",
        background:
          "linear-gradient(to bottom, #FFFFFF 0%, #F7F7F7 12%, #EFEFEF 40%, #EAEAEA 72%, #E6E6E6 100%)",
      }}
    >
      {!o ? (
        <div className={`${card} text-center`}>
          <h1 className="text-[19px] font-semibold">Pesanan tidak ditemukan</h1>
          <p className="mt-2 text-[13.5px] leading-relaxed text-[#6B6B6B]">
            Pesanan dengan ID <b>{id}</b> tidak ada di browser ini. Data prototype hanya tersimpan di
            browser tempat pesanan dibuat.
          </p>
          <div className="mt-5">
            <Link to="/" className={btn}>
              Kembali ke beranda
            </Link>
          </div>
        </div>
      ) : (
        <div className="mx-auto w-full max-w-[640px] space-y-5">
          {/* Judul */}
          <div className="text-center text-[#262626]">
            <p className="text-[12.5px] text-[#6B6B6B]">Pesanan berhasil dibuat</p>
            <h1 className="mt-1 text-[26px] font-light tracking-[0.02em] sm:text-[32px]">{o.id}</h1>
            <p className="mt-1 text-[12.5px] text-[#6B6B6B]">{tgl(o.tanggal)}</p>
          </div>

          {/* Ringkasan */}
          <div className={card}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h2 className="text-[17px] font-semibold tracking-[0.02em]">{o.paket}</h2>
              <span className="text-[17px] font-light">
                {o.nominal > 0 ? rupiah(o.nominal) : "Menunggu penawaran"}
              </span>
            </div>
            {o.nominal > 0 && (
              <p className="mt-1 text-[12.5px] text-[#6B6B6B]">
                {o.rencanaBayar === "lunas" ? "Pembayaran lunas sekaligus" : `Uang muka 50%: ${rupiah(dpAmount(o))}`}
              </p>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
              <span className={`rounded-full border px-3 py-1 text-[12px] font-semibold ${BAYAR_CLS[o.bayar]}`}>
                Pembayaran: {BAYAR_LABEL[o.bayar]}
              </span>
              <span className="rounded-full border border-[#D4D4D4] bg-white px-3 py-1 text-[12px] font-semibold">
                Proyek: {PROYEK_LABEL[o.proyek]}
              </span>
              {o.nominal > 0 && (
                <button
                  type="button"
                  onClick={() => setInvoiceOpen(true)}
                  className="cursor-pointer rounded-full border border-[#3F3F3F] bg-white px-3 py-1 text-[12px] font-semibold transition-colors hover:bg-[#F3F3F3]"
                >
                  Lihat invoice
                </button>
              )}
            </div>

            <dl className="mt-5 grid grid-cols-[110px_1fr] gap-x-3 gap-y-2 text-[13px]">
              <dt className="text-[#6B6B6B]">Nama</dt>
              <dd>{o.klien}</dd>
              <dt className="text-[#6B6B6B]">Perusahaan</dt>
              <dd>{o.perusahaan}</dd>
              <dt className="text-[#6B6B6B]">Email</dt>
              <dd className="break-all">{o.email}</dd>
              <dt className="text-[#6B6B6B]">WhatsApp</dt>
              <dd>{o.telepon}</dd>
              {o.masalah && (
                <>
                  <dt className="text-[#6B6B6B]">Kebutuhan</dt>
                  <dd className="italic">{o.masalah}</dd>
                </>
              )}
            </dl>
          </div>

          {/* Pembayaran */}
          {perluBayar && <PaymentCard key={`${o.id}-${o.bayar}`} o={o} card={card} />}

          {/* Tahapan */}
          <div className={card}>
            <h2 className="text-[15px] font-semibold tracking-[0.02em]">Tahapan pesanan</h2>
            <ol className="mt-4">
              {buildSteps(o).map((s, i, arr) => (
                <li key={s.title} className="relative flex gap-4 pb-6 last:pb-0">
                  {i < arr.length - 1 && (
                    <span
                      aria-hidden="true"
                      className={`absolute left-[13px] top-[28px] h-[calc(100%-28px)] w-px ${
                        s.state === "done" ? "bg-[#3F3F3F]" : "bg-[#D4D4D4]"
                      }`}
                    />
                  )}
                  <span
                    aria-hidden="true"
                    className={`relative z-10 flex h-[27px] w-[27px] flex-none items-center justify-center rounded-full text-[12px] font-bold ${
                      s.state === "done"
                        ? "bg-gradient-to-br from-[#7C7C7C] to-[#3F3F3F] text-white"
                        : s.state === "current"
                        ? "border-2 border-[#3F3F3F] bg-white text-[#3F3F3F]"
                        : "border border-[#D4D4D4] bg-white text-[#A3A3A3]"
                    }`}
                  >
                    {s.state === "done" ? (
                      <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M2.5 8.5l3.5 3.5 7.5-8" />
                      </svg>
                    ) : (
                      i + 1
                    )}
                  </span>
                  <div>
                    <div className={`text-[14px] font-semibold ${s.state === "todo" ? "text-[#8D8D8D]" : ""}`}>
                      {s.title}
                    </div>
                    <div className="mt-0.5 text-[12.5px] leading-relaxed text-[#6B6B6B]">{s.note}</div>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <p className="text-center text-[12px] leading-relaxed text-[#6B6B6B]">
            Simpan ID pesananmu. Status di halaman ini diperbarui otomatis saat tim kami mengubahnya.
            Prototype: data tersimpan di browser ini saja.
          </p>
          <div className="text-center">
            <Link to="/" className={btn}>
              Kembali ke beranda
            </Link>
          </div>

          {invoiceOpen && o.nominal > 0 && <InvoiceView o={o} onClose={() => setInvoiceOpen(false)} />}
        </div>
      )}
    </section>
  );
}