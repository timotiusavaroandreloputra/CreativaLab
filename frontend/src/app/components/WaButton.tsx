import React from "react";
import { dpAmount, rupiah } from "./orderStore";
import type { Order } from "./orderStore";

/* ================================================================== */
/*  Tombol "Hubungi" di panel admin: membuka WhatsApp ke nomor klien  */
/*  dengan pesan yang sudah terisi sesuai status pesanan.             */
/*  (wa.me hanya mengisi pesan; admin tetap menekan tombol Kirim.)    */
/*  Versi produksi: kirim otomatis dari server (WhatsApp Business     */
/*  API atau email) saat status berubah.                              */
/* ================================================================== */

/** Ubah nomor Indonesia (0812..., +62812..., 62812...) jadi format wa.me (62812...). Null jika tidak valid. */
export function normalizePhone(raw: string): string | null {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("0")) d = "62" + d.slice(1);
  else if (d.startsWith("8")) d = "62" + d;
  return /^62\d{8,13}$/.test(d) ? d : null;
}

// Nama badan usaha tidak dipotong menjadi sapaan ("CV Karya Mandiri" tetap utuh)
const BADAN = /^(pt|cv|ud|toko|yayasan|komunitas)$/i;

function sapaan(klien: string): string {
  const parts = klien.trim().split(/\s+/);
  const name = BADAN.test(parts[0] || "") ? klien.trim() : parts[0] || klien;
  return name === name.toLowerCase() ? name.replace(/(^|\s)\S/g, (c) => c.toUpperCase()) : name;
}

const clean = (s: string) => s.replace(/\u00a0/g, " ");

/** Pesan WhatsApp sesuai status pembayaran dan status proyek. */
export function buildWaMessage(o: Order, origin: string): string {
  const link = `${origin}/pesanan/${o.id}`;
  const nama = sapaan(o.klien);
  const jenis = o.paket.split(" - ")[0];
  const sisa = o.nominal - dpAmount(o);

  // 1) Belum bayar
  if (o.bayar === "pending") {
    if (o.nominal === 0) {
      return `Halo ${nama}, terima kasih sudah menghubungi Creativa Laboratorium. Kami sedang menyiapkan penawaran untuk kebutuhan website kamu dan akan segera mengabari. Pantau statusnya di ${link}`;
    }
    return clean(
      `Halo ${nama}, pesanan ${o.id} (${o.paket}) sudah kami terima. Agar pengerjaan dapat dimulai, mohon selesaikan pembayaran uang muka sebesar ${rupiah(dpAmount(o))}. Instruksi pembayaran ada di ${link}`
    );
  }

  // 2) Sudah bayar: pesan mengikuti tahap proyek
  switch (o.proyek) {
    case "belum":
      return `Halo ${nama}, uang muka pesanan ${o.id} sudah kami terima. Pengerjaan website ${jenis} dimulai hari ini. Pantau statusnya di ${link}`;
    case "dikerjakan":
      return `Halo ${nama}, pesanan ${o.id} sedang dalam tahap pengerjaan. Kami akan mengabari lagi saat hasilnya siap kamu tinjau. Pantau statusnya di ${link}`;
    case "revisi":
      return clean(
        `Halo ${nama}, hasil awal website ${jenis} pesanan ${o.id} sudah siap kamu tinjau. Silakan kirim catatan revisi lewat chat ini.${
          o.bayar === "dp" ? ` Sisa pelunasan ${rupiah(sisa)} dibayar sebelum serah terima.` : ""
        } Pantau statusnya di ${link}`
      );
    case "serah_terima":
      return `Halo ${nama}, website ${jenis} pesanan ${o.id} sudah siap diserahterimakan. Kami akan mengatur jadwal serah terima dan sesi pelatihan singkat bersamamu. Pantau statusnya di ${link}`;
    case "selesai":
      return `Halo ${nama}, pesanan ${o.id} sudah selesai. Terima kasih sudah mempercayakan website kamu kepada kami. Jika butuh perawatan atau perbaikan, hubungi kami lewat chat ini. Detail pesanan: ${link}`;
  }
}

export default function WaButton({ o }: { o: Order }) {
  const phone = normalizePhone(o.telepon);

  if (!phone) {
    return (
      <div>
        <span
          aria-disabled="true"
          className="inline-flex h-[34px] cursor-not-allowed items-center rounded-full border border-[#D4D4D4] bg-[#F1F1F1] px-4 text-[12.5px] font-semibold text-[#A3A3A3]"
        >
          Hubungi
        </span>
        <div className="mt-1 text-[12px] text-red-600">Nomor tidak valid ({o.telepon})</div>
      </div>
    );
  }

  const msg = buildWaMessage(o, window.location.origin);
  const href = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;

  return (
    <div>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        title={msg}
        aria-label={`Hubungi ${o.klien} lewat WhatsApp`}
        className="inline-flex h-[34px] items-center gap-2 rounded-full bg-gradient-to-br from-[#7C7C7C] to-[#3F3F3F] px-4 text-[12.5px] font-bold text-white shadow-[0_3px_8px_rgba(0,0,0,0.18)] transition-colors hover:from-[#6E6E6E] hover:to-[#303030]"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 11.5a8.4 8.4 0 0 1-12.6 7.3L3 20.5l1.7-5.2A8.4 8.4 0 1 1 21 11.5z" />
        </svg>
        Hubungi
      </a>
      <div className="mt-1 text-[12px] text-[#6B6B6B]">{o.telepon}</div>
    </div>
  );
}
