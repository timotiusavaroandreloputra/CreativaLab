import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import DotArrowButton from "./Dotarrowbutton";

interface Testimonial {
  id: number;
  key: string; // kunci terjemahan di i18n.ts: "t1", "t2", ...
  name: string;
  company: string;
  image?: string; // path foto di folder public, mis. "/budi.png". Kosong = tampil inisial.
  video?: string; // path video di folder public, mis. "/budi.mp4". Kalau diisi, video dipakai (bukan foto).
  halftone?: boolean; // true = foto jadi titik-titik. Default false = foto biasa. (Video selalu titik-titik.)
  // Khusus FOTO halftone / logo (opsional):
  scale?: number; // ukuran di dalam kotak, 0.3 - 1 (default IMAGE_SCALE). Logo biasanya 0.65 - 0.75.
  align?: "bottom" | "center"; // "bottom" = rata bawah (foto orang), "center" = tengah (logo). Default "bottom".
  boost?: number; // menebalkan titik untuk gambar bergaris tipis (default 1; logo coba 1.6 - 2).
}

// =====================================================================
// DI SINI TEMPAT MENAMBAH / MENGUBAH ORANG
//
// 1. Taruh file di folder `public` (nama tanpa spasi).
//    - FOTO: paling bagus PNG transparan (latar dihapus), mis. "budi.png".
//    - VIDEO: mp4 atau webm, mis. "budi.mp4". Video diubah jadi titik-titik
//      secara langsung (ikut bergerak). Tidak perlu suara, dan latar yang
//      polos terang (putih/krem) paling bagus: bagian terang dibiarkan kosong.
//      Perkecil dulu supaya ringan, lihat catatan di bawah.
// 2. Tambahkan satu objek baru di array bawah ini.
//    Isi `image` ATAU `video` (awali dengan "/"). Kalau dua-duanya diisi, video dipakai.
//    Foto tampil biasa. Tulis `halftone: true` kalau mau efek titik-titik.
// 3. Tambahkan teks kutipannya di src/i18n.ts pada
//    testimonials.t4 untuk bahasa id, en, dan zh.
// 4. Simpan. Panah dan kartu samping tampil otomatis kalau isinya lebih dari satu.
//
// Memperkecil video (butuh ffmpeg), hasilnya biasanya cuma 1-3 MB:
//   ffmpeg -i asli.mp4 -an -vf "scale=480:-2" -r 24 -crf 28 budi.mp4
// =====================================================================
const TESTIMONIALS: Testimonial[] = [
  { id: 1, key: "t1", name: "Pdt. Rinson Butarbutar, M.Th.", company: "GBI Taman Mahkota", image: "/pdt.png" },
  { id: 2, key: "t2", name: "Devintan", company: "TEAMVS", image: "/devin.png" },
  { id: 3, key: "t3", name: "Howard Putra Deo", company: "Castle Holding", image: "" },
];

// Warna: abu-abu ke putih, bergradasi.
const SECTION_BG =
  "linear-gradient(to bottom, #ffffff 0%, #ffffff 24%, #e9e9eb 60%, #efeff1 100%)";
const TILE_BG = "linear-gradient(180deg, #d4d4d8 0%, transparent 100%)";
const INK = "#1c1c1f";
const INK_SOFT = "#6e6e73";
const DOT = "#18181b"; // warna titik halftone

// Kecepatan jalan otomatis, dalam "kartu per detik".
// 0.06 = pelan (sekitar 1 kartu tiap 16 detik). 0 = mati.
const AUTO_SPEED = 0.06;
// Seberapa cepat kartu meluncur saat panah diklik (makin besar = makin cepat)
const CLICK_EASE = 5;
// Berhenti jalan sendiri selama kursor ada di atas kartu (desktop). false = tetap jalan.
const PAUSE_ON_HOVER = true;

// Halftone: jumlah titik per sisi (makin besar = titik makin halus), dan resolusi kanvas.
const DOT_COLS = 88; // 56 = kasar, 88-100 = halus seperti meetcleo (video: turunkan ke ~72 kalau berat)
const CANVAS_PX = 704; // kelipatan DOT_COLS supaya tiap sel tepat 8px
// Ukuran titik terbesar relatif ke sel (0.5 = hanya bersentuhan, >0.5 = bagian gelap menyatu jadi blok pekat)
const DOT_MAX = 0.56;

// ---- Khusus FOTO halftone / logo ----
// Ukuran default gambar di dalam kotak (1 = penuh sampai tepi). Disisakan sedikit ruang supaya tidak terpotong.
const IMAGE_SCALE = 0.88;

type Fit = { scale: number; align: "bottom" | "center"; boost: number };
const DEFAULT_FIT: Fit = { scale: IMAGE_SCALE, align: "bottom", boost: 1 };

// ---- Khusus VIDEO ----
// Berapa kali per detik titik digambar ulang (24 sudah mulus, makin kecil makin ringan).
const VIDEO_FPS = 24;
// Batas "terang dibiarkan kosong" (0..1). Makin besar = makin banyak bagian terang
// yang tidak diberi titik (latar lebih bersih, tapi detail wajah bisa ikut hilang).
const VIDEO_CUT = 0.2;
// true kalau latar videomu GELAP dan subjeknya terang: titik dipasang di bagian terang.
const VIDEO_INVERT = false;

const mod = (a: number, n: number) => ((a % n) + n) % n;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const initials = (name: string) =>
  name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();

// Jarak antar pusat kartu dalam piksel (harus sama dengan --card-w + --gap di CSS)
const stepPx = () => {
  const w = window.innerWidth;
  return Math.min(w * 0.86, 860) + clamp(w * 0.175, 40, 290);
};

const OFFSETS = [-2, -1, 0, 1, 2, 3]; // slot kartu; yang di luar layar tidak terlihat

const isVideoSrc = (src: string) => /\.(mp4|webm|ogv|mov|m4v)(\?.*)?$/i.test(src);

// ---------------------------------------------------------------------
// Sumber (foto / frame video) -> grid kepadatan titik (0..1) per sel.
// ---------------------------------------------------------------------
function sourceToGrid(
  ctx: CanvasRenderingContext2D,
  src: CanvasImageSource,
  sw: number,
  sh: number,
  video: boolean,
  out: Float32Array,
  fit: Fit = DEFAULT_FIT
) {
  ctx.clearRect(0, 0, DOT_COLS, DOT_COLS);
  if (video) {
    // video: penuhi kotak (seperti object-cover), terpusat
    const s = Math.max(DOT_COLS / sw, DOT_COLS / sh);
    const w = sw * s;
    const h = sh * s;
    ctx.drawImage(src, (DOT_COLS - w) / 2, (DOT_COLS - h) / 2, w, h);
  } else {
    // foto / logo: muat utuh, diperkecil sesuai fit.scale, rata bawah atau tengah
    const s = Math.min(DOT_COLS / sw, DOT_COLS / sh) * clamp(fit.scale, 0.2, 1);
    const w = sw * s;
    const h = sh * s;
    const y = fit.align === "center" ? (DOT_COLS - h) / 2 : DOT_COLS - h;
    ctx.drawImage(src, (DOT_COLS - w) / 2, y, w, h);
  }
  const px = ctx.getImageData(0, 0, DOT_COLS, DOT_COLS).data;
  for (let i = 0; i < out.length; i++) {
    const r = px[i * 4], gr = px[i * 4 + 1], b = px[i * 4 + 2];
    const lum = (0.299 * r + 0.587 * gr + 0.114 * b) / 255;
    if (video) {
      // video tidak punya alpha: bagian terang dibiarkan kosong supaya latar kartu terlihat
      const dark = VIDEO_INVERT ? lum : 1 - lum;
      out[i] = clamp((dark - VIDEO_CUT) / (1 - VIDEO_CUT));
    } else {
      const a = px[i * 4 + 3] / 255;
      // bagian terang tetap kebagian titik kecil supaya subjek tidak bolong
      const d = a * (0.22 + 0.78 * (1 - lum));
      // boost > 1 menebalkan bagian yang tipis (garis logo) supaya titiknya tidak jarang
      out[i] = fit.boost === 1 ? d : Math.pow(d, 1 / Math.max(0.2, fit.boost));
    }
  }
}

// Gambar titik-titik. k = 0..1 (seberapa dekat kartu ke tengah): titik membesar dan menebal.
function paintDots(cv: HTMLCanvasElement, g: Float32Array, k: number) {
  const ctx = cv.getContext("2d")!;
  ctx.clearRect(0, 0, CANVAS_PX, CANVAS_PX);
  const cell = CANVAS_PX / DOT_COLS;
  ctx.fillStyle = DOT;
  ctx.globalAlpha = 0.6 + 0.4 * k;
  ctx.beginPath();
  for (let y = 0; y < DOT_COLS; y++) {
    for (let x = 0; x < DOT_COLS; x++) {
      const d = g[y * DOT_COLS + x];
      if (d < 0.05) continue;
      const r = cell * DOT_MAX * Math.sqrt(d) * (0.62 + 0.45 * k);
      if (r < 0.5) continue;
      const cx = (x + 0.5) * cell;
      const cy = (y + 0.5) * cell;
      ctx.moveTo(cx + r, cy);
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
    }
  }
  ctx.fill();
}

// ---------------------------------------------------------------------
// Foto ATAU video -> titik-titik. Makin gelap bagian gambar, makin besar titiknya.
// Video: diputar diam-diam (tanpa suara, berulang), setiap frame diubah jadi titik.
// `active` = kartu cukup dekat ke layar; di luar itu video dijeda supaya hemat CPU.
// ---------------------------------------------------------------------
function HalftoneMedia({
  src,
  alt,
  near,
  active,
  fit,
  fallback,
}: {
  src: string;
  alt: string;
  near: number;
  active: boolean;
  fit: Fit;
  fallback: React.ReactNode;
}) {
  const video = isVideoSrc(src);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const gridRef = useRef<Float32Array>(new Float32Array(DOT_COLS * DOT_COLS));
  const sampleRef = useRef<CanvasRenderingContext2D | null>(null);
  const nearRef = useRef(near);
  nearRef.current = near;
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const q = Math.round(clamp(near) * 20);

  const sampler = () => {
    if (!sampleRef.current) {
      const c = document.createElement("canvas");
      c.width = DOT_COLS;
      c.height = DOT_COLS;
      const sctx = c.getContext("2d", { willReadFrequently: true })!;
      sctx.imageSmoothingEnabled = true;
      sctx.imageSmoothingQuality = "high"; // perkecilan halus, supaya titik video tidak berkedip
      sampleRef.current = sctx;
    }
    return sampleRef.current;
  };

  const paintVideo = () => {
    const v = videoRef.current;
    const cv = canvasRef.current;
    if (!v || !cv || !v.videoWidth) return;
    sourceToGrid(sampler(), v, v.videoWidth, v.videoHeight, true, gridRef.current);
    paintDots(cv, gridRef.current, clamp(nearRef.current));
  };

  // ----- FOTO: baca sekali, simpan grid -----
  useEffect(() => {
    if (video) return;
    let dead = false;
    setReady(false);
    setFailed(false);
    const img = new Image();
    img.onload = () => {
      if (dead) return;
      sourceToGrid(sampler(), img, img.width, img.height, false, gridRef.current, fit);
      setReady(true);
    };
    img.onerror = () => !dead && setFailed(true);
    img.src = src;
    return () => {
      dead = true;
    };
  }, [src, video, fit.scale, fit.align, fit.boost]);

  // FOTO: gambar ulang hanya kalau tingkat kedekatan berubah (hemat CPU)
  useEffect(() => {
    if (video || !ready || !canvasRef.current) return;
    paintDots(canvasRef.current, gridRef.current, q / 20);
  }, [video, ready, q]);

  // ----- VIDEO: putar / jeda sesuai posisi kartu -----
  useEffect(() => {
    if (!video) return;
    const v = videoRef.current;
    if (!v) return;
    v.muted = true; // wajib supaya boleh autoplay
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (active && !reduced) v.play().catch(() => {});
    else v.pause();
  }, [video, active, src]);

  // VIDEO: gambar titik tiap frame (dibatasi VIDEO_FPS)
  useEffect(() => {
    if (!video) return;
    let raf = 0;
    let lastDraw = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const v = videoRef.current;
      if (!v || v.paused || v.readyState < 2) return;
      if (now - lastDraw < 1000 / VIDEO_FPS) return;
      lastDraw = now;
      paintVideo();
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [video, src]);

  // VIDEO yang sedang dijeda: tetap gambar ulang saat kartu bergeser
  useEffect(() => {
    if (!video) return;
    const v = videoRef.current;
    if (v && v.paused) paintVideo();
  }, [video, q]);

  if (failed) return <>{fallback}</>;

  return (
    <>
      {video && (
        <video
          ref={videoRef}
          src={src}
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          tabIndex={-1}
          onLoadedData={paintVideo}
          onError={() => setFailed(true)}
          style={{ position: "absolute", width: 1, height: 1, opacity: 0, pointerEvents: "none" }}
        />
      )}
      <canvas
        ref={canvasRef}
        width={CANVAS_PX}
        height={CANVAS_PX}
        role="img"
        aria-label={alt}
        className="w-full h-full"
      />
    </>
  );
}

export default function KlienTestimoni() {
  const { t } = useTranslation();
  const n = TESTIMONIALS.length;
  const many = n > 1;

  // pos = posisi pita dalam satuan kartu (pecahan, naik terus tanpa batas)
  const [pos, setPos] = useState(0);
  const posRef = useRef(0);
  const target = useRef<number | null>(null); // dipakai saat panah / kartu samping diklik

  // drag / geser
  const [dragging, setDragging] = useState(false);
  const dragging_ = useRef(false);
  const hovering = useRef(false);
  const moved = useRef(0); // total jarak geser, untuk membedakan drag dari klik
  const drag = useRef({ x: 0, pos: 0, lastX: 0, lastT: 0, v: 0 });

  useEffect(() => {
    if (!many) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); // batasi supaya tidak loncat saat tab sempat tidak aktif
      last = now;
      const before = posRef.current;

      if (target.current !== null) {
        const diff = target.current - posRef.current;
        if (reduced || Math.abs(diff) < 0.002) {
          posRef.current = target.current;
          target.current = null;
        } else {
          posRef.current += diff * Math.min(1, dt * CLICK_EASE);
        }
      } else if (!reduced && !dragging_.current && !(PAUSE_ON_HOVER && hovering.current)) {
        posRef.current += AUTO_SPEED * dt; // jalan terus, pelan, tanpa jeda
      }

      if (posRef.current !== before) setPos(posRef.current);
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [many]);

  const go = (delta: number) => {
    const from = target.current ?? Math.round(posRef.current);
    target.current = from + delta;
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!many || (e.pointerType === "mouse" && e.button !== 0)) return;
    dragging_.current = true;
    target.current = null; // batalkan luncuran yang sedang jalan
    moved.current = 0;
    drag.current = { x: e.clientX, pos: posRef.current, lastX: e.clientX, lastT: performance.now(), v: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging_.current) return;
    const d = drag.current;
    const dx = e.clientX - d.x;
    moved.current = Math.max(moved.current, Math.abs(dx));
    posRef.current = d.pos - dx / stepPx(); // geser kanan = kartu mundur
    setPos(posRef.current);
    const now = performance.now();
    const dt = Math.max(1, now - d.lastT);
    d.v = 0.8 * d.v + 0.2 * ((e.clientX - d.lastX) / dt); // piksel per ms, dihaluskan
    d.lastX = e.clientX;
    d.lastT = now;
  };

  const endDrag = () => {
    if (!dragging_.current) return;
    dragging_.current = false;
    setDragging(false);
    // lempar sedikit sesuai kecepatan, lalu pas-kan ke kartu terdekat
    const flick = (-drag.current.v * 1000) / stepPx() * 0.25;
    target.current = Math.round(posRef.current + clamp(flick, -1, 1));
  };

  const base = Math.floor(pos);
  const frac = pos - base;
  const offsets = many ? OFFSETS : [0];

  return (
    <section
      className="py-16 sm:py-24 overflow-hidden"
      style={
        {
          background: SECTION_BG,
          color: INK,
          "--card-w": "min(86vw, 860px)",
          "--gap": "clamp(40px, 17.5vw, 290px)",
        } as React.CSSProperties
      }
    >
      <div className="text-center px-4">
        <h1 className="text-3xl sm:text-[3.25rem] font-light tracking-tight leading-[1.1]">
          {t("testimonials.title1")}
          <br />
          {t("testimonials.title2")}
        </h1>

        {many && (
          <div className="mt-8 flex justify-center gap-4">
            <DotArrowButton dir="prev" label={t("testimonials.prev")} onClick={() => go(-1)} color={INK} />
            <DotArrowButton dir="next" label={t("testimonials.next")} onClick={() => go(1)} color={INK} />
          </div>
        )}
      </div>

      {/* Semua kartu menumpuk di satu sel grid, lalu digeser dengan translateX */}
      <div
        className={`${many ? "mt-16 sm:mt-44" : "mt-12 sm:mt-24"} grid select-none`}
        style={{
          cursor: many ? (dragging ? "grabbing" : "grab") : undefined,
          touchAction: "pan-y", // geser horizontal = drag kartu, vertikal tetap scroll halaman
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerEnter={(e) => { if (e.pointerType === "mouse") hovering.current = true; }}
        onPointerLeave={() => { hovering.current = false; }}
      >
        {offsets.map((offset) => {
          const v = base + offset; // key tetap saat pita berjalan, jadi kartu mengalir mulus
          const item = TESTIMONIALS[mod(v, n)];
          const dist = many ? Math.abs(offset - frac) : 0; // jarak kartu dari tengah (satuan kartu)
          const near = 1 - clamp(dist); // 1 = tepat di tengah, 0 = sudah jauh
          const active = dist < 1.6; // video hanya diputar kalau kartu cukup dekat ke layar
          const media = item.video || item.image;
          const initialsNode = (
            <span className="text-5xl font-light" style={{ color: "#a1a1a6" }}>
              {initials(item.name)}
            </span>
          );
          return (
            <article
              key={v}
              onClick={many ? () => { if (moved.current < 6) target.current = v; } : undefined}
              aria-hidden={dist > 0.5}
              style={{
                gridArea: "1 / 1",
                justifySelf: "center",
                width: "var(--card-w)",
                transform: `translateX(calc(${many ? offset - frac : 0} * (var(--card-w) + var(--gap))))`,
              }}
              className="rounded-[2.5rem] sm:rounded-[6rem] bg-white p-3 sm:p-[30px] flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-[50px]"
            >
              <div
                className="relative sm:w-[41%] aspect-square flex-shrink-0 rounded-[2rem] sm:rounded-[3.75rem] overflow-hidden flex items-center justify-center"
                style={{ background: TILE_BG }}
              >
                {media ? (
                  item.halftone || item.video ? (
                    <HalftoneMedia
                      src={media}
                      alt={item.name}
                      near={near}
                      active={active}
                      fit={{
                        scale: item.scale ?? IMAGE_SCALE,
                        align: item.align ?? "bottom",
                        boost: item.boost ?? 1,
                      }}
                      fallback={initialsNode}
                    />
                  ) : (
                    <img
                      src={media}
                      alt={item.name}
                      draggable={false}
                      className="w-full h-full object-cover object-top"
                    />
                  )
                ) : (
                  initialsNode
                )}
              </div>

              <div className="px-3 pb-4 sm:px-0 sm:pb-0 sm:pr-6">
                <p className="text-lg sm:text-2xl font-light leading-[1.28]">
                  “{t(`testimonials.${item.key}`)}”
                </p>
                <p
                  className="mt-7 text-[12px] sm:text-[13px] tracking-wider font-mono uppercase"
                  style={{ color: INK_SOFT }}
                >
                  {item.name}, {item.company}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}