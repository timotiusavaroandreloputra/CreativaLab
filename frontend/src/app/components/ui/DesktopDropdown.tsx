import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { DotArrow } from "./DotIcons";

/* ====================================================================== */
/*  Dropdown menu desktop (gaya Cleo)                                      */
/*  - Muncul saat kursor diarahkan ke tombol menu (tanpa klik), tepat      */
/*    di bawah navbar, tanpa overlay gelap / blur layar penuh.             */
/*  - Isi: kartu lebar berwarna (maks 3) dengan pil kaca berisi nama +     */
/*    panah titik. Link sisanya (kalau ada) tampil sebagai daftar teks.    */
/*  - Semua ukuran memakai var(--u) dari header (1u = sekitar 1px di       */
/*    layar 1920px), jadi proporsinya ikut layar.                          */
/* ====================================================================== */

type SubLink = { title: string; href: string };

const u = (n: number) => `calc(var(--u) * ${n})`;

// Ukuran (diukur dari video Cleo, dalam satuan u)
const DD = {
  width: 500,   // lebar panel
  pad: 30,      // jarak kartu dari tepi panel
  gap: 15,      // jarak antar kartu
  cardH: 138,   // tinggi kartu
  cardR: 40,    // kelengkungan sudut kartu
  panelR: 54,   // kelengkungan sudut panel
  bridge: 26,   // jarak panel dari navbar (area ini tetap "menempel" supaya panel tidak menutup saat kursor turun)
  pillH: 50,    // tinggi pil nama
  pillFont: 17,
  rowH: 61,     // tinggi tiap baris daftar teks
  listTop: 30,  // jarak daftar teks dari kartu terakhir
  rowFont: 18,
  cardsMax: 3,  // jumlah link pertama yang jadi kartu besar
};

// Pengali kecepatan: 1 = persis Cleo, 1.5 = agak lebih lambat, 2 = dua kali lebih lambat
const SLOW = 1.8;

const FADE_IN = 0.8;
const EASE_IN = [0.4, 0, 0.2, 1] as const;
const CARDS_OUT = 0.49 * SLOW;
const CARDS_EASE = [0.2, 0.8, 0.4, 1] as const;
const PANEL_OUT = 0.49 * SLOW;
const PANEL_EASE = [0.1, 1, 0.2, 1] as const;

// Pindah menu saat hover (Products -> About): isi lama & baru saling menimpa (crossfade)
const SWITCH_DUR = 0.62;
const SWITCH_EASE = [0.3, 0.8, 0.58, 1] as const;
type Data = { id: string; links: SubLink[] };

// Latar panel: abu hangat di atas, memudar ke hampir hitam (posisi dalam satuan u dari tepi atas panel)
const PANEL_BG =
  "linear-gradient(180deg, " +
  `rgba(126,124,122,0.97) 0, rgba(118,114,110,0.97) ${u(60)}, rgba(112,102,96,0.97) ${u(150)}, ` +
  `rgba(78,70,59,0.97) ${u(222)}, rgba(40,37,22,0.97) ${u(294)}, rgba(12,15,5,0.97) ${u(330)}, ` +
  "rgba(8,11,3,0.96) 78%, rgba(24,19,13,0.92) 100%)";

// ===== Warna kartu: diambil langsung (piksel demi piksel) dari kartu di video Cleo =====
//   green = kartu "Pay later", blue = kartu "Invest", peach = kartu "Savings"
// Tiap kartu = gradasi dasar + bercak cahaya. Ubah kode hex di bawah kalau mau menyetel warnanya.
export const THEMES = {
  // Hijau: gelap di kiri (#1e2d13), terang ke kanan-bawah (#9fad74)
  green:
    "radial-gradient(48% 95% at 80% 80%, rgba(170,184,118,0.72) 0%, rgba(170,184,118,0) 70%), " +
    "linear-gradient(96deg, #34452c 0%, #263817 8%, #1e2d13 34%, #24361a 54%, #5b7340 76%, #7a8f4f 100%)",
  // Biru keabuan: terang di atas (#b0bfc6) ke sedikit lebih gelap di bawah (#99a8b1), sudut agak gelap
  blue:
    "radial-gradient(135% 150% at 50% 50%, rgba(70,82,92,0) 55%, rgba(70,82,92,0.2) 100%), " +
    "linear-gradient(180deg, #b0bfc6 0%, #a5b4bc 50%, #99a8b1 100%)",
  // Peach: krem di kiri (#e8dac0), oranye lembut di tengah-kanan (#d5a576 - #dea178), lebih gelap di bawah
  peach:
    "radial-gradient(45% 85% at 38% 92%, rgba(186,120,84,0.5) 0%, rgba(186,120,84,0) 70%), " +
    "linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(120,72,42,0.16) 100%), " +
    "linear-gradient(100deg, #e8dac0 0%, #e3c9ac 14%, #d5a576 32%, #d3a886 48%, #dcb18f 66%, #dca882 84%, #dea178 100%)",
} as const;
export type ThemeKey = keyof typeof THEMES;
// Urutan dipakai kalau judul link tidak dikenali (sama dengan urutan kartu di video)
const FALLBACK_ORDER: ThemeKey[] = ["green", "blue", "peach"];

// Perusahaan = hijau, Karir = biru, Klien & Testimoni = peach (urutan yang sama dengan video: Pay later, Invest, Savings)
export const themeFor = (title: string, i: number): ThemeKey => {
  const t = title.toLowerCase();
  if (/profil|profile|company|perusahaan|公司/.test(t)) return "green";
  if (/karir|career|lowongan|job|职业|招聘/.test(t)) return "blue";
  if (/client|klien|testimon/.test(t)) return "peach";
  return FALLBACK_ORDER[i % FALLBACK_ORDER.length];
};

// ===== Gambar / video latar kartu (opsional) =====
// Isi dengan file di folder public/, mis. "/foto.jpg". Kosongkan = hanya gradasi warna.
// Kunci = nama warna di atas (green, blue, peach). Video diputar otomatis, mute, berulang.
const CARD_MEDIA: Partial<Record<ThemeKey, string>> = {
  // green: "/foto-perusahaan.jpg",
  // blue: "/foto-karir.jpg",
  // peach: "/foto-klien.jpg",
};
const isVideo = (src: string) => /\.(mp4|webm|mov)$/i.test(src);

type Props = {
  openId: string | null; // id menu yang sedang terbuka (null = tertutup)
  links: SubLink[];
  resolveRoute: (href: string, title: string) => string;
  onNavigate: () => void;
  onPointerEnter?: () => void;
  onPointerLeave?: () => void;
};

export default function DesktopDropdown({
  openId,
  links,
  resolveRoute,
  onNavigate,
  onPointerEnter,
  onPointerLeave,
}: Props) {
  // simpan isi terakhir supaya tetap tampil saat fade-out
  const last = useRef<Data | null>(null);
  if (openId) last.current = { id: openId, links };
  const data = last.current;

  // isi menu sebelumnya, ditahan sebentar supaya bisa crossfade saat pindah menu
  const shownRef = useRef<Data | null>(null);
  const [leaving, setLeaving] = useState<Data | null>(null);
  const switching = shownRef.current !== null && openId !== null && shownRef.current.id !== openId;

  useEffect(() => {
    if (!openId) {
      shownRef.current = null;
      setLeaving(null);
      return;
    }
    const prev = shownRef.current;
    shownRef.current = { id: openId, links };
    if (prev && prev.id !== openId) {
      setLeaving(prev);
      const t = setTimeout(() => setLeaving(null), SWITCH_DUR * 1000 + 60);
      return () => clearTimeout(t);
    }
  }, [openId]);

  const layerStyle: React.CSSProperties = {
    gridArea: "1 / 1",
    padding: u(DD.pad),
    display: "flex",
    flexDirection: "column",
    gap: u(DD.gap),
  };

  const renderContent = (d: Data) => (
    <>
      {d.links.slice(0, DD.cardsMax).map((sub, i) => (
        <Card
          key={`${sub.href}-${i}`}
          sub={sub}
          index={i}
          to={resolveRoute(sub.href, sub.title)}
          onNavigate={onNavigate}
        />
      ))}

      {d.links.length > DD.cardsMax && (
        <div style={{ marginTop: u(DD.listTop - DD.gap) }}>
          {d.links.slice(DD.cardsMax).map((sub, i) => (
            <React.Fragment key={`${sub.href}-${i}`}>
              {i > 0 && <div aria-hidden="true" style={{ height: 1, background: "rgba(255,255,255,0.22)" }} />}
              <Link
                to={resolveRoute(sub.href, sub.title)}
                onClick={onNavigate}
                className="flex items-center justify-center text-center"
                style={{
                  height: u(DD.rowH),
                  fontSize: u(DD.rowFont),
                  fontWeight: 300,
                  color: "rgba(255,255,255,0.72)",
                  textDecoration: "none",
                  transition: "color 200ms ease",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#fff")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(255,255,255,0.72)")}
              >
                {sub.title}
              </Link>
            </React.Fragment>
          ))}
        </div>
      )}
    </>
  );

  return (
    <AnimatePresence>
      {openId && data && (
        <motion.div
          key="dropdown"
          onMouseEnter={onPointerEnter}
          onMouseLeave={onPointerLeave}
          className="absolute pointer-events-auto select-none"
          style={{
            top: "100%",
            left: `calc(50% - ${u(DD.width / 2)})`,
            width: u(DD.width),
            paddingTop: u(DD.bridge),
            zIndex: 60,
          }}
        >
          <div style={{ position: "relative", display: "grid" }}>
            {/* Latar panel: tetap utuh saat pindah menu, fade sendiri saat buka/tutup */}
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: FADE_IN, ease: EASE_IN } }}
              exit={{ opacity: 0, transition: { duration: PANEL_OUT, ease: PANEL_EASE } }}
              style={{
                position: "absolute",
                inset: 0,
                pointerEvents: "none",
                borderRadius: u(DD.panelR),
                background: PANEL_BG,
                border: "1px solid rgba(255,255,255,0.16)",
                boxShadow: "inset 0 1px 0 rgba(255,255,255,0.18), 0 30px 60px -24px rgba(0,0,0,0.5)",
              }}
            />

            {/* Isi lama: memudar keluar (hanya saat pindah menu) */}
            {leaving && (
              <motion.div
                key={`leave-${leaving.id}`}
                aria-hidden="true"
                initial={{ opacity: 1 }}
                animate={{ opacity: 0, transition: { duration: SWITCH_DUR, ease: SWITCH_EASE } }}
                style={{ ...layerStyle, pointerEvents: "none" }}
              >
                {renderContent(leaving)}
              </motion.div>
            )}

            {/* Isi baru: memudar masuk. Buka pertama = FADE_IN, pindah menu = SWITCH_DUR */}
            <motion.div
              key={data.id}
              initial={{ opacity: 0 }}
              animate={{
                opacity: 1,
                transition: switching
                  ? { duration: SWITCH_DUR, ease: SWITCH_EASE }
                  : { duration: FADE_IN, ease: EASE_IN },
              }}
              exit={{ opacity: 0, transition: { duration: CARDS_OUT, ease: CARDS_EASE } }}
              style={{ ...layerStyle, position: "relative" }}
            >
              {renderContent(data)}
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Card({
  sub,
  index,
  to,
  onNavigate,
}: {
  sub: SubLink;
  index: number;
  to: string;
  onNavigate: () => void;
}) {
  const theme = themeFor(sub.title, index);
  const media = CARD_MEDIA[theme];
  return (
    <Link
      to={to}
      onClick={onNavigate}
      className="group relative flex items-center justify-center overflow-hidden"
      style={{
        height: u(DD.cardH),
        borderRadius: u(DD.cardR),
        textDecoration: "none",
        color: "#fff",
      }}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 transition-[filter] duration-300 group-hover:brightness-110"
        style={{ background: THEMES[theme] }}
      />
      {media &&
        (isVideo(media) ? (
          <video
            src={media}
            autoPlay
            loop
            muted
            playsInline
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover pointer-events-none"
          />
        ) : (
          <img src={media} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover pointer-events-none" />
        ))}

      {/* Pil kaca: nama + panah titik */}
      <span
        className="relative inline-flex items-center"
        style={{
          height: u(DD.pillH),
          padding: `0 ${u(18)} 0 ${u(22)}`,
          gap: u(10),
          borderRadius: 9999,
          background: "rgba(255,255,255,0.14)",
          border: "1px solid rgba(255,255,255,0.22)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          fontSize: u(DD.pillFont),
          fontWeight: 300,
          letterSpacing: "0.01em",
          whiteSpace: "nowrap",
        }}
      >
        <span>{sub.title}</span>
        <DotArrow size={18} />
      </span>
    </Link>
  );
}