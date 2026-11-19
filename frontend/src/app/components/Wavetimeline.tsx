import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

// Milestone ASLI saja (urut dari yang paling lama). Teks diambil dari i18n:
// sejarah.tl1.date / sejarah.tl1.text, sejarah.tl2.date / ... dst.
// Mau tambah titik? Tambah angkanya di sini + key i18n-nya di id, en, zh.
const ITEMS = [1, 2];

const H = 160; // tinggi area garis (px)
const SQ = 10; // ukuran kotak milestone (px)
const DOTS = 6; // jumlah untai/baris titik
const STEP = 6; // jarak antar kolom titik (px)

// Margin kiri/kanan: full-bleed, mengikuti lebar layar (bukan container tengah)
const SIDE = "clamp(1.5rem, 5vw, 6rem)";

// Jarak antar milestone mengikuti lebar layar: lega di layar besar, rapat di HP.
const calcGap = () => Math.round(Math.min(960, Math.max(300, window.innerWidth * 0.48)));

// angka pseudo-acak yang stabil (0..1), supaya sebaran titik tidak berubah-ubah tiap frame
const hash = (a: number, b: number) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

export default function WaveTimeline() {
  const { t } = useTranslation();
  const sectionRef = useRef<HTMLElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const drag = useRef({ down: false, startX: 0, startScroll: 0 });
  const [gap, setGap] = useState<number>(() => (typeof window !== "undefined" ? calcGap() : 600));

  useEffect(() => {
    const onResize = () => setGap(calcGap());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // ---------- Animasi garis titik-titik (gaya meetcleo) ----------
  useEffect(() => {
    const canvas = canvasRef.current;
    const scroller = scrollRef.current;
    if (!canvas || !scroller) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let raf = 0;
    let boost = 0;
    let lastScroll = scroller.scrollLeft;
    let w = 0;
    let nodes: number[] = [];

    const measure = () => {
      const inner = canvas.parentElement as HTMLElement;
      w = inner.offsetWidth;
      canvas.width = w * dpr;
      canvas.height = H * dpr;
      nodes = Array.from(inner.querySelectorAll<HTMLElement>("[data-node]")).map((el) => el.offsetLeft);
    };
    measure();
    window.addEventListener("resize", measure);

    const frame = (time: number) => {
      const viewL = scroller.scrollLeft;
      const viewR = viewL + scroller.clientWidth;

      // makin cepat di-drag/scroll, makin lebar gelombangnya; diam = tenang
      const v = Math.abs(viewL - lastScroll);
      lastScroll = viewL;
      const target = Math.min(v * 1.1, 50) + (drag.current.down ? 10 : 0);
      boost += (target - boost) * 0.08;
      const amp = 14 + boost;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, H);

      const x0 = (nodes[0] ?? 0) + SQ / 2; // pusat kotak pertama
      const xN = (nodes[nodes.length - 1] ?? 0) + SQ / 2; // pusat kotak terakhir
      const tt = reduce ? 0 : time / 1000;
      const cy = H / 2;
      ctx.fillStyle = "#1d1d1d";

      // m = 0 (diam): titik rapi dalam beberapa baris + sedikit jitter
      // m = 1 (di-drag): tiap baris jadi untai sinus, fasenya beda-beda -> saling silang
      const m = Math.min(1, boost / 22);
      const k = (2 * Math.PI) / (gap * 0.95); // 1 gelombang ≈ 1 jarak antar milestone
      const c0 = Math.max(Math.ceil(x0 / STEP), Math.floor(viewL / STEP) - 1);
      const c1 = Math.min(Math.floor(xN / STEP), Math.ceil(viewR / STEP) + 1);

      for (let c = c0; c <= c1; c++) {
        const x = c * STEP;
        // 0 tepat di kotak milestone (titik menyatu), melebar di tengah-tengah
        const env = Math.pow(Math.abs(Math.sin((Math.PI * (x - x0)) / gap)), 0.8);

        for (let j = 0; j < DOTS; j++) {
          const row = (j / (DOTS - 1)) * 2 - 1; // -1..1
          const jit = hash(c, j) * 2 - 1;

          const rest = row * 0.8 + jit * 0.25;
          const wave = Math.sin(x * k * (1 + 0.12 * row) + j * 1.1 + tt * 0.7 * (j % 2 ? 1 : -1));
          const wob = reduce ? 0 : 1.5 * Math.sin(tt * (0.8 + hash(c, j + 3)) + 6.28 * hash(c, j + 9));

          const y = cy + env * (amp * ((1 - m) * rest + m * wave) + wob);
          ctx.globalAlpha = 0.55 + 0.35 * hash(c, j + 5);
          ctx.fillRect(x, y, 1.7, 1.7);
        }
      }

      // kotak milestone
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#1d1d1d";
      nodes.forEach((n) => ctx.fillRect(n, cy - SQ / 2, SQ, SQ));

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", measure);
    };
  }, [gap]);

  // ---------- Drag (mouse) + label "DRAG" yang ngikutin kursor ----------
  const hideLabel = () => {
    if (labelRef.current) labelRef.current.style.opacity = "0";
  };
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !scrollRef.current) return;
    drag.current = { down: true, startX: e.clientX, startScroll: scrollRef.current.scrollLeft };
    scrollRef.current.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const sc = scrollRef.current;
    if (e.pointerType !== "mouse" || !sc) return;
    if (drag.current.down) {
      sc.scrollLeft = drag.current.startScroll - (e.clientX - drag.current.startX);
    }
    // kalau semua konten sudah muat di layar, tidak ada yang bisa di-drag: sembunyikan label
    if (sc.scrollWidth <= sc.clientWidth + 1) {
      hideLabel();
      return;
    }
    const sec = sectionRef.current;
    const label = labelRef.current;
    if (sec && label) {
      const r = sec.getBoundingClientRect();
      label.style.transform = `translate(${e.clientX - r.left + 16}px, ${e.clientY - r.top - 30}px)`;
      label.style.opacity = "1";
    }
  };
  const endDrag = () => {
    drag.current.down = false;
  };

  return (
    <section ref={sectionRef} className="relative w-full pb-28 md:pb-44">
      <h3
        className="text-4xl md:text-6xl font-light tracking-tight leading-[1.1] mb-16 md:mb-24"
        style={{ paddingInline: SIDE }}
      >
        {t("sejarah.timelineTitle", { defaultValue: "Jejak langkah kami" })}
      </h3>

      <div
        ref={scrollRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={hideLabel}
        className="w-full overflow-x-auto select-none cursor-grab active:cursor-grabbing [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ touchAction: "pan-x" }}
      >
        <div className="relative w-max" style={{ paddingLeft: SIDE, paddingRight: SIDE }}>
          <canvas ref={canvasRef} className="absolute left-0 top-0 pointer-events-none" style={{ width: "100%", height: H }} />

          <div className="flex" style={{ paddingTop: H / 2 + 96 }}>
            {ITEMS.map((n) => (
              <div key={n} data-node className="shrink-0 pr-10" style={{ width: gap }}>
                <p className="text-5xl md:text-6xl lg:text-7xl font-light tracking-tight leading-none">
                  {t(`sejarah.tl${n}.date`, { defaultValue: "Isi tahun" })}
                </p>
                <p className="mt-7 text-[17px] md:text-[20px] lg:text-[22px] leading-[1.6] text-[#555] max-w-[480px]">
                  {t(`sejarah.tl${n}.text`, { defaultValue: "Tulis satu kalimat tentang momen ini." })}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* label yang ngikutin kursor (hanya muncul untuk mouse) */}
      <div
        ref={labelRef}
        aria-hidden
        className="pointer-events-none absolute left-0 top-0 flex items-center gap-2 text-[11px] tracking-widest text-[#1d1d1d] opacity-0 transition-opacity duration-200"
      >
        <span>‹</span>
        <span>DRAG</span>
        <span>›</span>
      </div>
    </section>
  );
}