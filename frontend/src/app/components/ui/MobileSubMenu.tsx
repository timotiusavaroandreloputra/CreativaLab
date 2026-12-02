import React, { useEffect, useState } from "react";
import { Link } from "react-router";
import { motion } from "framer-motion";
import { DotArrow } from "./DotIcons";
import { THEMES, themeFor } from "./DesktopDropdown";

/* ====================================================================== */
/*  Submenu MOBILE (gaya Cleo)                                             */
/*  Kartu lebar penuh berwarna (maks 3), tiap kartu punya pil kaca di      */
/*  tengah berisi nama + panah titik. Link sisanya (kalau ada) tampil      */
/*  sebagai daftar teks bergaris. Warna kartu sama dengan dropdown desktop */
/*  (diambil dari DesktopDropdown.tsx).                                    */
/*  Ukuran diukur dari layar contoh selebar 502px, lalu diskala mengikuti  */
/*  lebar layar.                                                           */
/* ====================================================================== */

const EASE = [0.16, 1, 0.3, 1] as const;

type SubLink = { title: string; href: string };

// Ukuran dasar (px pada lebar layar 502)
const M = {
  cardH: 137,    // tinggi kartu
  cardR: 40,     // kelengkungan sudut kartu
  gap: 15,       // jarak antar kartu
  pillH: 50,     // tinggi pil nama
  pillFont: 19,
  pillPadL: 24,
  pillPadR: 20,
  pillGap: 12,
  arrow: 22,     // ukuran panah titik di pil
  listTop: 30,   // jarak daftar teks dari kartu terakhir
  rowH: 65,      // tinggi tiap baris daftar teks
  rowFont: 21,
  cardsMax: 3,   // jumlah link pertama yang jadi kartu besar
};

// Skala ukuran mengikuti lebar layar (ukuran dasar = lebar 502px)
function useCleoScale() {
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

export function MobileSubMenu({
  links,
  resolveRoute,
  onNavigate,
  light = false,
}: {
  links: SubLink[];
  resolveRoute: (href: string, title: string) => string;
  onNavigate: () => void;
  light?: boolean; // true = menu di atas halaman terang (teks daftar jadi cokelat)
}) {
  const k = useCleoScale();
  const px = (n: number) => Math.round(n * k);

  const cards = links.slice(0, M.cardsMax);
  const rows = links.slice(M.cardsMax);

  const rowColor = light ? "rgba(74,37,35,0.82)" : "rgba(255,255,255,0.72)";
  const lineColor = light ? "rgba(58,29,19,0.22)" : "rgba(255,255,255,0.22)";

  const reveal = (i: number) => ({
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.35, ease: EASE, delay: 0.04 + i * 0.05 },
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: px(M.gap) }}>
      {cards.map((sub, i) => {
        const theme = themeFor(sub.title, i);
        return (
          <motion.div key={`${sub.href}-${i}`} {...reveal(i)}>
            <Link
              to={resolveRoute(sub.href, sub.title)}
              onClick={onNavigate}
              className="group relative flex items-center justify-center overflow-hidden cursor-pointer active:scale-[0.985] transition-transform"
              style={{
                height: px(M.cardH),
                borderRadius: px(M.cardR),
                textDecoration: "none",
                color: "#fff",
              }}
            >
              <span
                aria-hidden="true"
                className="absolute inset-0"
                style={{ background: THEMES[theme] }}
              />
              {/* Pil kaca: nama + panah titik */}
              <span
                className="relative inline-flex items-center"
                style={{
                  height: px(M.pillH),
                  padding: `0 ${px(M.pillPadR)}px 0 ${px(M.pillPadL)}px`,
                  gap: px(M.pillGap),
                  borderRadius: 9999,
                  background: "rgba(255,255,255,0.16)",
                  border: "1px solid rgba(255,255,255,0.24)",
                  backdropFilter: "blur(12px)",
                  WebkitBackdropFilter: "blur(12px)",
                  fontSize: px(M.pillFont),
                  fontWeight: 300,
                  letterSpacing: "0.01em",
                  whiteSpace: "nowrap",
                }}
              >
                <span>{sub.title}</span>
                <DotArrow size={px(M.arrow)} />
              </span>
            </Link>
          </motion.div>
        );
      })}

      {rows.length > 0 && (
        <motion.div {...reveal(cards.length)} style={{ marginTop: px(M.listTop - M.gap) }}>
          {rows.map((sub, i) => (
            <React.Fragment key={`${sub.href}-${i}`}>
              {i > 0 && <div aria-hidden="true" style={{ height: 1, background: lineColor }} />}
              <Link
                to={resolveRoute(sub.href, sub.title)}
                onClick={onNavigate}
                className="flex items-center justify-center text-center cursor-pointer active:opacity-70 transition-opacity"
                style={{
                  height: px(M.rowH),
                  fontSize: px(M.rowFont),
                  fontWeight: 300,
                  color: rowColor,
                  textDecoration: "none",
                }}
              >
                {sub.title}
              </Link>
            </React.Fragment>
          ))}
        </motion.div>
      )}
    </div>
  );
}

export default MobileSubMenu;
