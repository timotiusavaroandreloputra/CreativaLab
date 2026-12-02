import React, { useEffect } from "react";
import { useLocation } from "react-router";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import Header from "./Header";
import Footer from "./Footer";
import { DotArrow } from "./ui/DotIcons";
import { goHomeWithLoader } from "./PageLoader";

const EASE = [0.16, 1, 0.3, 1] as const;

// Teks langsung di sini, jadi tidak bergantung pada file terjemahan
const COPY = {
  id: {
    title: "Halaman tidak ditemukan",
    desc: "Alamat yang kamu buka tidak ada atau sudah dipindahkan. Periksa lagi alamatnya, atau kembali ke beranda.",
    home: "Kembali ke beranda",
    addr: "Alamat",
  },
  en: {
    title: "Page not found",
    desc: "The address you opened does not exist or has been moved. Check the URL, or head back home.",
    home: "Back to home",
    addr: "Address",
  },
  zh: {
    title: "找不到页面",
    desc: "你打开的地址不存在或已被移动。请检查网址，或返回首页。",
    home: "返回首页",
    addr: "地址",
  },
} as const;

/* ---------- Angka 404 dari titik-titik (font piksel 5x7) ---------- */
const GLYPHS: Record<string, string[]> = {
  "4": ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
  "0": [".###.", "#...#", "#..##", "#.#.#", "##..#", "#...#", ".###."],
};
const TEXT = "404";
const ROWS = 7;
const COLS = TEXT.length * 5 + (TEXT.length - 1); // 17 kolom (termasuk jarak antar angka)
const GAP = 20; // jarak antar titik
const PAD = 14;

const CSS = `
.nf-dot { transform-box: fill-box; transform-origin: center; }
.nf-dot {
  animation:
    nfIn 700ms cubic-bezier(0.16, 1, 0.3, 1) var(--d) both,
    nfWave 3400ms ease-in-out calc(1400ms + var(--d)) infinite;
}
@keyframes nfIn   { from { opacity: 0; transform: scale(0); } to { opacity: 1; transform: scale(1); } }
@keyframes nfWave { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.45; transform: scale(0.78); } }
@media (prefers-reduced-motion: reduce) { .nf-dot { animation: none !important; } }
`;

function DotNumber() {
  const W = (COLS - 1) * GAP + PAD * 2;
  const H = (ROWS - 1) * GAP + PAD * 2;
  const dots: React.ReactNode[] = [];

  TEXT.split("").forEach((ch, ci) => {
    const glyph = GLYPHS[ch];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < 5; c++) {
        const col = ci * 6 + c;
        const lit = glyph[r][c] === "#";
        dots.push(
          <circle
            key={`${ci}-${r}-${c}`}
            className={lit ? "nf-dot" : undefined}
            cx={PAD + col * GAP}
            cy={PAD + r * GAP}
            r={lit ? 6.4 : 2.6}
            fill={lit ? "#F6EBE0" : "#ffffff"}
            opacity={lit ? 1 : 0.16}
            style={lit ? ({ "--d": `${col * 70 + r * 25}ms` } as React.CSSProperties) : undefined}
          />
        );
      }
      // kolom jarak antar angka (titik redup saja)
      if (ci < TEXT.length - 1) {
        dots.push(
          <circle
            key={`gap-${ci}-${r}`}
            cx={PAD + (ci * 6 + 5) * GAP}
            cy={PAD + r * GAP}
            r={2.6}
            fill="#ffffff"
            opacity={0.16}
          />
        );
      }
    }
  });

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label="404"
      style={{
        width: "clamp(280px, 56vw, 620px)",
        height: "auto",
        filter: "drop-shadow(0 0 18px rgba(255,255,255,0.12))",
      }}
    >
      {dots}
    </svg>
  );
}

export default function NotFound() {
  const { i18n } = useTranslation();
  const location = useLocation();
  const code = i18n.language?.split("-")[0];
  const lang = code === "en" || code === "zh" ? code : "id";
  const c = COPY[lang];

  // Judul tab + minta mesin pencari tidak mengindeks halaman ini
  useEffect(() => {
    const prev = document.title;
    document.title = `${c.title} | CreativaLab`;
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex";
    document.head.appendChild(meta);
    return () => {
      document.title = prev;
      meta.parentNode?.removeChild(meta);
    };
  }, [c.title]);

  const fade = (delay: number) => ({
    initial: { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, ease: EASE, delay },
  });

  return (
    <div className="flex min-h-screen flex-col bg-black font-sans" data-nav-theme="dark">
      <Header />

      <main className="relative flex flex-1 items-center justify-center overflow-hidden px-6 pb-24 pt-[130px]">
        {/* Latar: kisi titik halus + cahaya hangat di belakang angka */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.07) 1px, transparent 1.6px)",
            backgroundSize: "22px 22px",
            WebkitMaskImage: "radial-gradient(60% 55% at 50% 42%, #000 0%, transparent 100%)",
            maskImage: "radial-gradient(60% 55% at 50% 42%, #000 0%, transparent 100%)",
          }}
        />
        
        <style>{CSS}</style>

        <div className="relative z-10 flex flex-col items-center text-center">
          <DotNumber />

          <motion.h1
            {...fade(0.35)}
            className="mt-10 text-[clamp(1.75rem,3.4vw,2.75rem)] font-light leading-tight tracking-tight text-white"
          >
            {c.title}
          </motion.h1>

          <motion.p {...fade(0.45)} className="mt-4 max-w-[480px] text-[15px] leading-relaxed text-white/65 sm:text-[16px]">
            {c.desc}
          </motion.p>

          {/* Alamat yang salah diketik */}
          <motion.div
            {...fade(0.52)}
            className="mt-5 flex max-w-[86vw] items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-[12.5px] text-white/50"
          >
            <span>{c.addr}</span>
            <code className="truncate font-mono text-white/70">{location.pathname}</code>
          </motion.div>

                    <motion.div {...fade(0.6)} className="mt-10">
            <button
              type="button"
              onClick={goHomeWithLoader}
              className="group inline-flex h-[52px] cursor-pointer items-center gap-3 rounded-full bg-white pl-7 pr-5 text-[15px] font-semibold text-[#3a1d13] shadow-[0_10px_30px_-10px_rgba(0,0,0,0.6)] transition-transform hover:scale-[1.03] active:scale-[0.98]"
            >
              {c.home}
              <DotArrow size={26} isLight />
            </button>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
}