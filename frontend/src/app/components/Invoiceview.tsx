import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { DP_RATE, diterima, dpAmount, rupiah, tgl } from "./Orderstore";
import type { Order } from "./Orderstore";

const PENERBIT = {
  nama: "CreativaLab",
  alamat: "IKN, Indonesia",
  email: "creativalab@email.com",
  telepon: "0895606091424",
};

const JATUH_TEMPO_HARI = 7; // jatuh tempo = tanggal pesanan + 7 hari

function tambahHari(iso: string, n: number) {
  const d = new Date(iso + "T00:00:00");
  d.setDate(d.getDate() + n);
  return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
}

const STATUS = {
  pending: { label: "BELUM DIBAYAR", cls: "border-amber-300 bg-amber-100 text-amber-900" },
  dp: { label: "DP DIBAYAR", cls: "border-sky-300 bg-sky-100 text-sky-900" },
  lunas: { label: "LUNAS", cls: "border-emerald-300 bg-emerald-100 text-emerald-900" },
} as const;

const printCss = `
@page { size: A4; margin: 12mm; }
@media print {
  html, body { height: auto !important; overflow: visible !important; background: #fff !important; }
  body > *:not(.inv-root) { display: none !important; }
  .inv-root {
    position: static !important;
    inset: auto !important;
    overflow: visible !important;
    background: none !important;
    padding: 0 !important;
    z-index: auto !important;
  }
  .inv-noprint { display: none !important; }
  #invoice-print {
    width: 100% !important;
    max-width: none !important;
    margin: 0 !important;
    padding: 0 !important;
    border: 0 !important;
    border-radius: 0 !important;
    box-shadow: none !important;
    break-inside: avoid;
    page-break-inside: avoid;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
}
`;
// Chip logo: lambang CL + CREATIVA bergradasi cokelat + LABORATORIUM selebar CREATIVA
function LogoChip() {
  const [markOk, setMarkOk] = useState(true);
  return (
    <div
      className="inline-flex items-center gap-2.5 py-2 pl-3 pr-6"
      style={{
        fontFamily: "'Cinzel', serif",
        background: "#FDFCFC",
        borderRadius: "9999px 9999px 9999px 8px", // kiri atas, kanan atas, kanan bawah, kiri bawah
        boxShadow: [
          "inset 0 1.5px 0 #fff",
          "inset 0 -2.5px 0 rgba(58,29,19,0.22)", // garis cokelat di tepi bawah
          "0 2px 4px rgba(58,29,19,0.08)",
          "0 10px 22px -8px rgba(58,29,19,0.25)",
        ].join(", "),
      }}
    >
      {markOk && (
        <img
          src="/logo.png"
          alt=""
          onError={() => setMarkOk(false)}
          className="h-[42px] w-[42px] flex-shrink-0 object-contain"
        />
      )}
      <div className="inline-flex flex-col">
        <span
          className="text-[27px] font-black leading-none tracking-[0.04em]"
          style={{
            background: "linear-gradient(180deg, #3a1d13 0%, #6b463c 100%)",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
            WebkitTextFillColor: "transparent",
          }}
        >
          CREATIVA
        </span>
        {/* huruf disebar rata supaya selebar CREATIVA */}
        <span
          className="-mt-[4px] flex justify-between px-[11%] text-[8.5px] leading-none"
          style={{ color: "#5b4038" }}
          aria-label="Laboratorium"
        >
          {"LABORATORIUM".split("").map((c, i) => (
            <span key={i} aria-hidden="true">
              {c}
            </span>
          ))}
        </span>
      </div>
    </div>
  );
}
export default function InvoiceView({ o, onClose }: { o: Order; onClose: () => void }) {
  const dp = dpAmount(o);
  const sisaTermin = o.nominal - dp;
  const sudahBayar = diterima(o);
  const sisa = o.nominal - sudahBayar;
  const st = STATUS[o.bayar];
  const noInvoice = `INV-${o.id}`;
  const [logoOk, setLogoOk] = useState(true);

  // Kunci scroll halaman di belakang, tutup dengan Esc
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const terminStatus = (ke: 1 | 2) => {
    const lunasTermin = ke === 1 ? o.bayar !== "pending" : o.bayar === "lunas";
    return lunasTermin ? "Sudah dibayar" : "Belum dibayar";
  };

  const btnMain =
    "h-[38px] cursor-pointer rounded-full bg-gradient-to-br from-[#7C7C7C] to-[#3F3F3F] px-5 text-[13px] font-bold text-white shadow-[0_3px_8px_rgba(0,0,0,0.18)] transition-colors hover:from-[#6E6E6E] hover:to-[#303030]";
  const btnSoft =
    "h-[38px] cursor-pointer rounded-full border border-[#D4D4D4] bg-white px-5 text-[13px] font-semibold transition-colors hover:bg-[#F3F3F3]";

  return createPortal(
    <div
      className="inv-root fixed inset-0 z-[1000] overflow-y-auto bg-black/45 px-4 py-8"
      style={{ fontFamily: "'Open Sans', sans-serif" }}
      role="dialog"
      aria-modal="true"
      aria-label={`Invoice ${noInvoice}`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <style>{printCss}</style>

      <div className="inv-noprint mx-auto mb-4 flex w-full max-w-[794px] justify-end gap-2">
        <button type="button" onClick={onClose} className={btnSoft}>
          Tutup
        </button>
        <button type="button" onClick={() => window.print()} className={btnMain}>
          Cetak / Simpan PDF
        </button>
      </div>

      <article
        id="invoice-print"
        className="relative isolate mx-auto w-full max-w-[794px] overflow-hidden rounded-[20px] border border-[#D9D9D9] bg-white px-7 py-8 text-[#262626] shadow-[0_8px_24px_rgba(0,0,0,0.12)] sm:px-10 sm:py-10"
      >
        {/* Watermark logo: pakai /logo.png (sama dengan halaman Harga); kalau tidak ada, teks CREATIVA */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center">
          {logoOk ? (
            <img
              src="/logo.png"
              alt=""
              onError={() => setLogoOk(false)}
              className="w-[62%] max-w-[460px] -rotate-[18deg] select-none opacity-[0.08] grayscale"
            />
          ) : (
            <span
              style={{ fontFamily: "'Cinzel', serif" }}
              className="-rotate-[18deg] select-none text-[88px] font-black tracking-[0.08em] text-[#262626] opacity-[0.05]"
            >
              CREATIVA
            </span>
          )}
        </div>

        {/* Kepala */}
        <header className="flex flex-wrap items-start justify-between gap-6">
          <div>
                        <LogoChip />
            <div className="mt-4 text-[12px] leading-relaxed text-[#6B6B6B]">
              <div className="font-semibold text-[#262626]">{PENERBIT.nama}</div>
              <div>{PENERBIT.alamat}</div>
              <div>
                {PENERBIT.email} / {PENERBIT.telepon}
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-[26px] font-light tracking-[0.12em]">INVOICE</div>
            <div className="mt-1 text-[13px] font-semibold">{noInvoice}</div>
            <span className={`mt-3 inline-block rounded-full border px-3 py-1 text-[11.5px] font-bold tracking-wide ${st.cls}`}>
              {st.label}
            </span>
          </div>
        </header>

        <hr className="my-6 border-[#E6E6E6]" />

        {/* Info */}
        <section className="grid gap-6 sm:grid-cols-2">
          <div className="text-[13px]">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[#8D8D8D]">Ditagihkan kepada</div>
            <div className="mt-2 font-semibold">{o.klien}</div>
            <div>{o.perusahaan}</div>
            <div className="break-all text-[#6B6B6B]">{o.email}</div>
            <div className="text-[#6B6B6B]">{o.telepon}</div>
          </div>
          <dl className="grid grid-cols-[120px_1fr] gap-x-3 gap-y-1.5 self-start text-[13px]">
            <dt className="text-[#6B6B6B]">Nomor pesanan</dt>
            <dd className="font-semibold">{o.id}</dd>
            <dt className="text-[#6B6B6B]">Tanggal terbit</dt>
            <dd>{tgl(o.tanggal)}</dd>
            <dt className="text-[#6B6B6B]">Jatuh tempo</dt>
            <dd>{tambahHari(o.tanggal, JATUH_TEMPO_HARI)}</dd>
          </dl>
        </section>

        {/* Rincian */}
        <section className="mt-8">
          <table className="w-full border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#D9D9D9] bg-[#F5F5F5] text-[11.5px] uppercase tracking-wide text-[#6B6B6B]">
                <th className="px-3 py-2.5 font-semibold">Deskripsi</th>
                <th className="px-3 py-2.5 text-right font-semibold">Jumlah</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-[#EEEEEE]">
                <td className="px-3 py-3">
                  <div className="font-semibold">Jasa pembuatan website</div>
                  <div className="text-[12px] text-[#6B6B6B]">{o.paket}</div>
                </td>
                <td className="px-3 py-3 text-right font-semibold">{rupiah(o.nominal)}</td>
              </tr>
              {o.rencanaBayar === "lunas" ? (
                <tr className="border-b border-[#EEEEEE]">
                  <td className="px-3 py-3">
                    <div>Pembayaran lunas (sekaligus)</div>
                    <div className="text-[12px] text-[#6B6B6B]">{o.bayar === "lunas" ? "Sudah dibayar" : "Belum dibayar"}</div>
                  </td>
                  <td className="px-3 py-3 text-right">{rupiah(o.nominal)}</td>
                </tr>
              ) : (
                <>
              <tr className="border-b border-[#EEEEEE]">
                <td className="px-3 py-3">
                  <div>Termin 1: Uang muka {Math.round(DP_RATE * 100)}%</div>
                  <div className="text-[12px] text-[#6B6B6B]">{terminStatus(1)}</div>
                </td>
                <td className="px-3 py-3 text-right">{rupiah(dp)}</td>
              </tr>
              <tr className="border-b border-[#EEEEEE]">
                <td className="px-3 py-3">
                  <div>Termin 2: Pelunasan {100 - Math.round(DP_RATE * 100)}%</div>
                  <div className="text-[12px] text-[#6B6B6B]">{terminStatus(2)} (ditagih saat serah terima)</div>
                </td>
                <td className="px-3 py-3 text-right">{rupiah(sisaTermin)}</td>
              </tr>
                </>
              )}
            </tbody>
          </table>

          <div className="mt-4 ml-auto w-full max-w-[320px] text-[13px]">
            <div className="flex justify-between py-1">
              <span className="text-[#6B6B6B]">Total</span>
              <span>{rupiah(o.nominal)}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-[#6B6B6B]">Sudah dibayar</span>
              <span>{rupiah(sudahBayar)}</span>
            </div>
            <div className="mt-1 flex justify-between border-t border-[#D9D9D9] pt-2 text-[15px] font-semibold">
              <span>Sisa tagihan</span>
              <span>{rupiah(sisa)}</span>
            </div>
          </div>
        </section>

        {/* Cara bayar */}
        <section className="mt-8 rounded-[14px] bg-[#F5F5F5] px-5 py-4 text-[12.5px] leading-relaxed text-[#6B6B6B]">
          <div className="font-semibold text-[#262626]">Cara pembayaran</div>
          <p className="mt-1">
            Buka halaman pesananmu di{" "}
            <span className="break-all font-semibold text-[#262626]">
              {typeof window !== "undefined" ? window.location.origin : ""}/pesanan/{o.id}
            </span>{" "}
            lalu pilih metode: QRIS, E-Wallet, Virtual Account, atau Convenience Store (Alfamart dan
            Indomaret). Status invoice ikut diperbarui setelah pembayaran diterima.
          </p>
        </section>

        <p className="mt-6 text-center text-[11.5px] text-[#8D8D8D]">
        </p>
      </article>
    </div>,
    document.body
  );
}