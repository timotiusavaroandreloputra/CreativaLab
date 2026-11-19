import React, { useEffect, useRef, useState } from "react";

/* ================================================================== */
/*  Animasi hover (meniru Cleo): gelombang titik menyusut ke pusat     */
/*  lalu mekar lagi. Aktif selama kursor ada di elemen ber-class       */
/*  "group" (baris menu / tombol silang).                              */
/* ================================================================== */
const DOT_HOVER_CSS = `
.dot-hv { transform-box: fill-box; transform-origin: center; }

/* Ikon plus: ujung lengan (jarak 3) menyusut dulu, lalu 2, lalu 1; mekar kebalikannya */
@keyframes dpW3 { 0%,12% {opacity:1;transform:scale(1)} 22%,62% {opacity:.2;transform:scale(.6)} 74%,100% {opacity:1;transform:scale(1)} }
@keyframes dpW2 { 0%,20% {opacity:1;transform:scale(1)} 30%,54% {opacity:.2;transform:scale(.6)} 66%,100% {opacity:1;transform:scale(1)} }
@keyframes dpW1 { 0%,28% {opacity:1;transform:scale(1)} 38%,46% {opacity:.2;transform:scale(.6)} 58%,100% {opacity:1;transform:scale(1)} }
.group:hover .dp-3 { animation: dpW3 1000ms ease-in-out infinite; }
.group:hover .dp-2 { animation: dpW2 1000ms ease-in-out infinite; }
.group:hover .dp-1 { animation: dpW1 1000ms ease-in-out infinite; }

/* Ikon silang (diukur dari video referensi, siklus 1200 ms):
   sudut (ring 2) mati duluan -> ring 1 (+100 ms) -> pusat (+170 ms),
   kosong sekitar 230 ms, lalu mekar kebalikannya: pusat -> ring 1 -> sudut.
   Titik "mati" = opacity .22 + scale .85 (sama dengan titik mati statis).
   Setelah mekar, semua titik diam menyala sekitar 620 ms, lalu ulang. */
@keyframes dxR2 { 0% {opacity:1;transform:scale(1)} 4% {opacity:.22;transform:scale(.85)} 44% {opacity:.22;transform:scale(.85)} 48.5%,100% {opacity:1;transform:scale(1)} }
@keyframes dxR1 { 0%,7% {opacity:1;transform:scale(1)} 11%,36.2% {opacity:.22;transform:scale(.85)} 41.2%,100% {opacity:1;transform:scale(1)} }
@keyframes dxR0 { 0%,12.5% {opacity:1;transform:scale(1)} 16.7%,33.3% {opacity:.22;transform:scale(.85)} 37.5%,100% {opacity:1;transform:scale(1)} }
.group:hover .dx-2, .dot-force .dx-2 { animation: dxR2 1200ms linear infinite; }
.group:hover .dx-1, .dot-force .dx-1 { animation: dxR1 1200ms linear infinite; }
.group:hover .dx-0, .dot-force .dx-0 { animation: dxR0 1200ms linear infinite; }

@media (prefers-reduced-motion: reduce) { .dot-hv { animation: none !important; } }
`;

/* ================================================================== */
/*  Ikon menu (hamburger <-> silang): grid 7x7                         */
/*  Meniru Cleo, diukur frame demi frame dari 5 kali transisi:         */
/*   1. Pola lama HILANG SEKETIKA (sekitar 1 frame, tanpa jeda).       */
/*   2. Lalu berjalan "tick" tiap +-120 ms. Di tick ke-k, yang menyala */
/*      adalah k titik yang DIPILIH ACAK ULANG dari pola baru          */
/*      (bukan titik yang bertambah satu per satu: anggotanya berganti */
/*      tiap tick, jadi terlihat berkedip). Ukuran naik 1, 2, 3, ...   */
/*   3. Di tick terakhir semua titik menyala dan diam.                 */
/*   Hamburger 15 titik = 14 tick (+-1,7 dtk), silang 9 titik = 8 tick */
/*   (+-0,95 dtk). Urutan acak, beda tiap klik.                        */
/* ================================================================== */
const IC_N = 7;
const IC_STEP = 3;
const IC_C = 3;
const ik = (r: number, c: number) => `${r},${c}`;

const HAMBURGER_SEQ: [number, number][] = [
  [1, 1], [1, 2], [1, 3], [1, 4], [1, 5],
  [3, 1], [3, 2], [3, 3], [3, 4], [3, 5],
  [5, 1], [5, 2], [5, 3], [5, 4], [5, 5],
];
const CROSS_SEQ: [number, number][] = [
  [1, 1], [1, 5], [2, 2], [2, 4], [3, 3], [4, 2], [4, 4], [5, 1], [5, 5],
];
const keysOf = (seq: [number, number][]) => seq.map(([r, c]) => ik(r, c));

// ===== Pengaturan (ubah di sini kalau mau menyetel kecepatan) =====
const TICK_MS = 120;     // jarak antar tick (Cleo: +-3,6 frame pada 30 fps = 120 ms)
const TICK_JITTER = 15;  // acak +-ms supaya tidak terasa mekanis
const FADE_MS = 45;      // lama nyala/mati satu titik (Cleo: sekitar 1 frame)
const INTRO_DOTS = true; // false = tanpa animasi intro saat halaman dimuat

const shuffle = <T,>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const IC_DOTS = Array.from({ length: IC_N * IC_N }, (_, i) => {
  const r = Math.floor(i / IC_N);
  const c = i % IC_N;
  return { r, c, x: 1.5 + c * IC_STEP, y: 1.5 + r * IC_STEP };
}).filter((d) => Math.hypot(d.r - IC_C, d.c - IC_C) <= 3.2);

// hovered: opsional. Isi dengan state hover tombolnya kalau tombol TIDAK punya class "group"
// (di video kamu animasi hover tidak jalan, karena selector .group:hover tidak ketemu).
export function DotIcon({ open, isLight, hovered }: { open: boolean; isLight?: boolean; hovered?: boolean }) {
  const color = isLight ? "#3a1d13" : "#ffffff";

  // lit = titik yang sedang menyala. settled = pembentukan selesai (hover boleh aktif)
  const [lit, setLit] = useState<Set<string>>(() => new Set(keysOf(open ? CROSS_SEQ : HAMBURGER_SEQ)));
  const [settled, setSettled] = useState(true);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastOpen = useRef(open);
  const touched = useRef(false); // sudah diklik? (membatalkan intro)

  const stop = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };

  // Pola lama langsung hilang, lalu tick demi tick: k titik acak menyala, k = 1, 2, ... n
  const play = (seq: [number, number][]) => {
    stop();
    setSettled(false);
    const keys = keysOf(seq);
    const n = keys.length;
    let k = 0;

    const step = () => {
      k += 1;
      if (k >= n) {
        setLit(new Set(keys));
        setSettled(true);
        timer.current = null;
        return;
      }
      setLit(new Set(shuffle(keys).slice(0, k)));
      timer.current = setTimeout(step, TICK_MS + (Math.random() * 2 - 1) * TICK_JITTER);
    };

    step(); // tick pertama langsung: pola lama hilang & 1 titik baru menyala di saat yang sama
  };

  // Klik tombol: hamburger <-> silang
  useEffect(() => {
    if (lastOpen.current === open) return;
    lastOpen.current = open;
    touched.current = true;
    play(open ? CROSS_SEQ : HAMBURGER_SEQ);
  }, [open]);

  // Intro saat halaman dimuat (meniru Cleo): hamburger diam -> menyusut ke titik tengah -> menyala lagi
  useEffect(() => {
    if (!INTRO_DOTS || open) return;
    const t1 = setTimeout(() => {
      if (touched.current) return;
      setLit(new Set([ik(IC_C, IC_C)]));
    }, 1500);
    const t2 = setTimeout(() => {
      if (touched.current) return;
      play(HAMBURGER_SEQ);
    }, 1800);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => stop, []);

  return (
    <>
      <style>{DOT_HOVER_CSS}</style>
      <svg width={21} height={21} viewBox="0 0 21 21" aria-hidden="true" className={hovered ? "dot-force" : undefined}>
        {IC_DOTS.map(({ r, c, x, y }) => {
          const on = lit.has(ik(r, c));
          const ring = Math.max(Math.abs(r - IC_C), Math.abs(c - IC_C));
          const hover = open && settled && on;
          return (
  <circle
    key={`${r}-${c}`}
    className="dot-anim"
              cx={x}
              cy={y}
              r={0.95}
              fill={color}
              style={{
                opacity: on ? 1 : 0.22,
                transform: on ? "scale(1)" : "scale(0.85)",
                transformBox: "fill-box",
                transformOrigin: "center",
                transition: `opacity ${FADE_MS}ms linear, transform ${FADE_MS}ms linear, fill 300ms ease`,
              }}
            />
          );
        })}
      </svg>
    </>
  );
}
/* ================================================================== */
/*  SideRing: garis tepi tipis, terang di KIRI & KANAN saja            */
/*  Pakai di dalam tombol bulat (tombol harus "relative rounded-full") */
/*    <button className="relative rounded-full"><SideRing /> ... </button> */
/*  Hapus border/ring/shadow putih lama di tombolnya supaya tidak numpuk. */
/*  Ketebalan: ubah padding 0.7px (coba 0.6 - 1px).                    */
/* ================================================================== */
const SIDE_RING_CSS = `
.side-ring {
  position: absolute; inset: 0; border-radius: 50%; padding: 0.7px; pointer-events: none;
  background: conic-gradient(from 0deg, rgba(255,255,255,0.0) 0deg, rgba(255,255,255,0.029) 15deg, rgba(255,255,255,0.148) 30deg, rgba(255,255,255,0.353) 45deg, rgba(255,255,255,0.586) 60deg, rgba(255,255,255,0.77) 75deg, rgba(255,255,255,0.84) 90deg, rgba(255,255,255,0.77) 105deg, rgba(255,255,255,0.586) 120deg, rgba(255,255,255,0.353) 135deg, rgba(255,255,255,0.148) 150deg, rgba(255,255,255,0.029) 165deg, rgba(255,255,255,0.0) 180deg, rgba(255,255,255,0.0) 180deg, rgba(255,255,255,0.029) 195deg, rgba(255,255,255,0.148) 210deg, rgba(255,255,255,0.353) 225deg, rgba(255,255,255,0.586) 240deg, rgba(255,255,255,0.77) 255deg, rgba(255,255,255,0.84) 270deg, rgba(255,255,255,0.77) 285deg, rgba(255,255,255,0.586) 300deg, rgba(255,255,255,0.353) 315deg, rgba(255,255,255,0.148) 330deg, rgba(255,255,255,0.029) 345deg, rgba(255,255,255,0.0) 360deg);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor; mask-composite: exclude;
}`;

export function SideRing() {
  return (
    <>
      <style>{SIDE_RING_CSS}</style>
      <span className="side-ring" aria-hidden="true" />
    </>
  );
}

/* ================================================================== */
/*  DotChevron                                                         */
/* ================================================================== */
export function DotChevron({ dir = "right", isLight }: { dir?: "left" | "right"; isLight?: boolean }) {
  const lit = new Set(["0,0", "1,1", "2,2", "1,3", "0,4"]);
  const fillColor = isLight ? "#3a1d13" : "#ffffff";

  return (
    <span className="flex-shrink-0 w-4 h-4 flex items-center justify-center" aria-hidden="true">
      <svg
        width="14"
        height="14"
        viewBox="0 0 14 14"
        className={`w-3.5 h-3.5 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          dir === "left"
            ? "group-hover:-translate-x-1 group-active:-translate-x-1.5 rotate-180"
            : "group-hover:translate-x-1 group-active:translate-x-1.5"
        }`}
      >
        {Array.from({ length: 5 }).flatMap((_, r) =>
          Array.from({ length: 3 }).map((__, c) => {
            const on = lit.has(`${c},${r}`);
            return (
              <circle
                key={`${c}-${r}`}
                cx={2 + c * 4}
                cy={1.5 + r * 4}
                r={on ? 1.9 : 1.1}
                fill={fillColor}
                opacity={on ? 1 : 0.3}
                className="transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
              />
            );
          })
        )}
      </svg>
    </span>
  );
}

/* ================================================================== */
/*  DotArrow: grid bulat 7x7. Idle = chevron statis.                   */
/*  Hover (parent ber-class "group") = gelombang kiri -> kanan.        */
/* ================================================================== */
const DOT_ARROW_CSS = `
.dot-arrow-dot { transform-box: fill-box; transform-origin: center; }
.group:hover .dot-arrow-dot {
  animation: dotArrowWave 800ms ease-out infinite;
  animation-fill-mode: backwards;
}
@keyframes dotArrowWave {
  0%   { opacity: 0.2;  transform: scale(0.8); }
  10%  { opacity: 1;    transform: scale(1.3); }
  35%  { opacity: 0.55; transform: scale(1); }
  65%, 100% { opacity: 0.2; transform: scale(0.8); }
}
`;

export function DotArrow({ size = 32, isLight }: { size?: number; isLight?: boolean }) {
  const N = 7;
  const C = 3; // pusat grid
  const fillColor = isLight ? "#4a2523" : "#ffffff";
  const STEP = 100; // ms jeda antar kolom gelombang

  const dots: React.ReactNode[] = [];
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      // potong sudut supaya grid berbentuk lingkaran
      if (Math.hypot(r - C, c - C) > 3.2) continue;

      const arm = C - Math.abs(r - C);
      const lit = c === 2 + arm;
      const idx = c - arm + C; // ujung panah (baris tengah) menyala duluan

      dots.push(
        <circle
          key={`${r}-${c}`}
          className="dot-arrow-dot"
          cx={2 + c * 4}
          cy={2 + r * 4}
          r={lit ? 1.55 : 1.2}
          fill={fillColor}
          opacity={lit ? 0.95 : 0.2}
          style={{ animationDelay: `${idx * STEP}ms` }}
        />
      );
    }
  }

  return (
    <span
      className="flex-shrink-0 flex items-center justify-center"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <style>{DOT_ARROW_CSS}</style>
      <svg width={size} height={size} viewBox="0 0 28 28">
        {dots}
      </svg>
    </span>
  );
}

/* ================================================================== */
/*  DotPlus: grid 7x7 bulat, titik terang membentuk tanda +            */
/* ================================================================== */
const PLUS_C = 3;
const PLUS_DOTS = Array.from({ length: 49 }, (_, i) => {
  const r = Math.floor(i / 7);
  const c = i % 7;
  return {
    r,
    c,
    lit: r === PLUS_C || c === PLUS_C,
    d: Math.max(Math.abs(r - PLUS_C), Math.abs(c - PLUS_C)),
  };
}).filter((p) => Math.hypot(p.r - PLUS_C, p.c - PLUS_C) <= 3.2);

export function DotPlus({ isLight, size = 22 }: { isLight?: boolean; size?: number }) {
  const fillColor = isLight ? "#3a1d13" : "#ffffff";

  return (
    <span
      className="flex-shrink-0 flex items-center justify-center"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <style>{DOT_HOVER_CSS}</style>
      <svg width={size} height={size} viewBox="0 0 28 28">
        {PLUS_DOTS.map(({ r, c, lit, d }) => (
          <circle
            key={`${r}-${c}`}
            className={lit && d > 0 ? `dot-hv dp-${d}` : undefined}
            cx={2 + c * 4}
            cy={2 + r * 4}
            r={lit ? 1.4 : 1.1}
            fill={fillColor}
            opacity={lit ? 1 : 0.2}
          />
        ))}
      </svg>
    </span>
  );
}