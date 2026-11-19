import React, { useEffect, useState } from "react";
import { Link } from "react-router";
import { motion } from "framer-motion";
import { DotArrow } from "./DotIcons";

// Tile bertumpuk ala meetcleo (menu mobile): kotak lebar berlatar gradien + pill kaca di tengah.
// Letakkan file ini di folder components/ui/ (sejajar dengan MenuTiles.tsx).

const EASE = [0.16, 1, 0.3, 1] as const;

type SubLink = { title: string; href: string };

// ===== Latar tile =====
// Warna kartu Perusahaan / Karir / Klien disamakan dengan versi desktop.
// Mau pakai foto? Ganti salah satu nilai jadi mis. "url(/foto-perusahaan.jpg) center/cover".
const BG_COMPANY = "linear-gradient(105deg,#c3410f 0%,#c75524 55%,#c2653a 100%)";
const BG_CAREER = "linear-gradient(180deg,#cdb374 0%,#9a8a4e 34%,#5f4322 60%,#b69858 100%)";
const BG_CLIENT = "linear-gradient(160deg,#8a8d93 0%,#4a4c52 100%)";
// Untuk menu lain (mis. Studi Kasus, Proyek Unggulan): bergantian hijau / biru / peach
const BG_CYCLE = [
  "linear-gradient(135deg,#2f4a36 0%,#8ea36b 100%)",
  "linear-gradient(160deg,#a9bcc7 0%,#4f6b7d 100%)",
  "linear-gradient(135deg,#ecd3ae 0%,#cf8f64 100%)",
];

const bgFor = (title: string, i: number) => {
  const t = title.toLowerCase();
  if (/profil|profile|company|perusahaan|公司/.test(t)) return BG_COMPANY;
  if (/karir|career|lowongan|job|职业|招聘/.test(t)) return BG_CAREER;
  if (/client|klien|testimon|客户|评价/.test(t)) return BG_CLIENT;
  return BG_CYCLE[i % BG_CYCLE.length];
};

// Skala ukuran mengikuti lebar layar (ukuran dasar = lebar 502px, sama seperti MenuTiles)
function useScale() {
  const get = () =>
    typeof window === "undefined" ? 1 : Math.min(Math.max(window.innerWidth, 320), 560) / 502;
  const [k, setK] = useState(get);
  useEffect(() => {
    const on = () => setK(get());
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return k;
}

export default function SubMenuStack({
  links,
  resolveRoute,
  onNavigate,
}: {
  links: SubLink[];
  resolveRoute: (href: string, title: string) => string;
  onNavigate: () => void;
}) {
  const k = useScale();
  const px = (n: number) => Math.round(n * k);

  // 3 menu pertama jadi tile bergambar, sisanya (kalau ada) jadi baris teks dengan garis pemisah
  const tiles = links.slice(0, 3);
  const rows = links.slice(3);

  const reveal = (i: number) => ({
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.35, ease: EASE, delay: 0.04 + i * 0.05 },
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: px(14) }}>
      {tiles.map((sub, i) => (
        <motion.div key={`${sub.href}-${i}`} {...reveal(i)}>
          <Link
            to={resolveRoute(sub.href, sub.title)}
            onClick={onNavigate}
            className="group relative flex items-center justify-center overflow-hidden active:scale-[0.985] transition-transform"
            style={{ height: px(132), borderRadius: px(40), background: bgFor(sub.title, i) }}
          >
            {/* tekstur titik halus, nyambung dengan ikon halftone di desktop */}
            <span
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.9) 1px, transparent 1.5px)",
                backgroundSize: "6px 6px",
                opacity: 0.18,
              }}
            />
            {/* sedikit kedalaman: atas agak terang, bawah agak gelap */}
            <span
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{ background: "linear-gradient(180deg, rgba(255,255,255,0.10), rgba(0,0,0,0.10))" }}
            />
            {/* pill kaca di tengah */}
            <span
              className="relative flex items-center rounded-full border border-white/35 bg-white/20 group-hover:bg-white/30 backdrop-blur-md transition-colors text-white font-light"
              style={{
                height: px(48),
                padding: `0 ${px(16)}px 0 ${px(22)}px`,
                gap: px(10),
                fontSize: px(18),
              }}
            >
              <span>{sub.title}</span>
              <DotArrow size={px(22)} isLight={false} />
            </span>
          </Link>
        </motion.div>
      ))}

      {rows.length > 0 && (
        <div style={{ marginTop: px(6) }}>
          {rows.map((sub, i) => (
            <motion.div key={`${sub.href}-${i}`} {...reveal(tiles.length + i)}>
              <Link
                to={resolveRoute(sub.href, sub.title)}
                onClick={onNavigate}
                className="block text-center text-[color:var(--menu-ink)] active:opacity-70 transition-opacity"
                style={{
                  padding: `${px(18)}px 0`,
                  fontSize: px(18),
                  fontWeight: 300,
                  borderTop: i > 0 ? "1px solid color-mix(in srgb, currentColor 22%, transparent)" : undefined,
                }}
              >
                {sub.title}
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}