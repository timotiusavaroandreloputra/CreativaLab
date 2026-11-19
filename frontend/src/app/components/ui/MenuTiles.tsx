import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { motion, useReducedMotion } from "framer-motion";
import { Building2, BookOpen, Users, Briefcase, Sparkles } from "lucide-react";
import { DotArrow } from "./DotIcons";
import LiquidGlass from "./LiquidGlass";

const EASE = [0.16, 1, 0.3, 1] as const;
const TILE_IMAGES: Record<string, string> = {};

// ===== VIDEO ISI IKON TILE (gaya Cleo) =====
// Video dipakai di kartu "Perusahaan", "Karir", dan "Klien & Testimoni" (dikenali dari judulnya),
// kartu lain tetap ikon biasa. Taruh file video di folder public/ lalu panggil dengan "/nama.mp4".
// Kalau file gagal dimuat, otomatis coba sumber berikutnya di array, lalu kembali ke ikon biasa.
// Saran: hindari spasi dan "&" di nama file (mis. client-testimoni.mp4).
const COMPANY_VIDEO = "/logo.mp4";
const CAREER_VIDEOS = ["/gemini_generated_video_cut_4s.mp4"];
const CLIENT_VIDEOS = ["/Client & Testimoni.mp4"];
// Latar emas kartu Karir (titik putih halftone muncul di atas warna ini)
const CAREER_TILE_BG = "linear-gradient(180deg,#cdb374 0%,#9a8a4e 34%,#5f4322 60%,#b69858 100%)";
// Latar kartu Klien & Testimoni
const CLIENT_TILE_BG = "linear-gradient(160deg,#8a8d93 0%,#4a4c52 100%)";
// true  = gaya Cleo: video dibaca per frame lalu diubah jadi titik putih (halftone) di atas latar polos
// false = video tampil polos apa adanya
const DOTS_ON_VIDEO = true;
// Warna latar tile Perusahaan saat mode halftone
const VIDEO_TILE_BG = "linear-gradient(105deg,#c3410f 0%,#c75524 55%,#c2653a 100%)";

// ===== PERILAKU VIDEO =====
// true  = video DIAM di frame terakhir (ikon sudah utuh). Mouse: diputar dari awal saat kursor masuk.
//         Sentuh/HP: diputar sekali otomatis saat kartu muncul, dan diputar lagi saat di-tap.
// false = video autoplay sekali begitu menu terbuka (perilaku lama)
const PLAY_ON_HOVER = true;
const AUTOPLAY_ON_OPEN = true;
// false = setelah animasi otomatis selesai, hover / tap TIDAK memutarnya lagi (diam di frame terakhir)
const REPLAY_ON_HOVER = false;
// Jeda (ms) sebelum diputar otomatis, supaya kartu selesai muncul dulu
const AUTOPLAY_DELAY = 350;
// Mode PLAY_ON_HOVER: posisi diam (detik dari AKHIR video). 0.05 = hampir frame terakhir.
// Kalau frame terakhir videonya kosong, ganti REST_FROM_END jadi lebih besar (mis. 0.5).
const REST_FROM_END = 0.05;
// Mode autoplay (PLAY_ON_HOVER = false): true = putar sekali lalu berhenti, false = loop
const PLAY_ONCE = true;

const HALFTONE = {
  cells: 34,          // jumlah titik ke samping. Makin besar = titik makin kecil & rapat
  autoContrast: true, // true = kecerahan video diratakan otomatis
  // "luma" = berdasarkan terang/gelap (kartu Karir). "diff" = berdasarkan beda dari warna latar di
  // pinggiran video (kartu Perusahaan). `invert` diabaikan di mode diff.
  mode: "luma" as "luma" | "diff",
  // Hanya mode "luma": "auto" = deteksi dari sudut video, true = titik di bagian gelap, false = di bagian terang
  invert: "auto" as "auto" | boolean,
  threshold: 0.4,     // 0..1. Naikkan = titik makin sedikit
  gamma: 0.8,         // di bawah 1 = titik lebih besar, di atas 1 = lebih kecil
  maxScale: 0.58,     // ukuran titik maksimum relatif ke jarak (0.5 = saling menyentuh)
  minRadius: 0.45,    // titik lebih kecil dari ini (px) tidak digambar
  color: "255,255,255",
  fps: 24,            // seberapa sering titik diperbarui
};
type HalftoneCfg = typeof HALFTONE;

// Pengaturan khusus per kartu (menimpa HALFTONE di atas)
const COMPANY_HALFTONE: HalftoneCfg = { ...HALFTONE, mode: "diff", threshold: 0.35 };
const CAREER_HALFTONE: HalftoneCfg = { ...HALFTONE };
const CLIENT_HALFTONE: HalftoneCfg = { ...HALFTONE };

// ===== UKURAN & PROPORSI KARTU DESKTOP (diukur dari kartu Cleo) =====
// Semua angka = pecahan dari LEBAR kartu, jadi proporsinya tetap di ukuran layar apa pun.
const CARD = {
  radius: 0.31,     // kelengkungan sudut kartu
  tile: 0.377,      // ukuran kotak ikon
  tileRadius: 0.3,  // kelengkungan sudut kotak ikon
  padY: 0.126,      // jarak kotak ikon dari tepi atas, dan panah dari tepi bawah
  arrow: 0.152,     // ukuran panah titik
  font: 0.074,      // ukuran tulisan judul
};

// ===== LOOK KARTU DESKTOP =====
// "slate" = kartu abu grafit di atas latar abu-kebiruan. "olive" = taupe hangat -> zaitun gelap.
const LOOK: "slate" | "olive" = "slate";
// true  = latar menu desktop berupa gradasi sesuai LOOK. false = pakai latar bawaan
const CLEO_BACKDROP = false;
const BACKDROP_OPACITY = 1;

// Cahaya tipis di SAMPING kartu (garis putih 1px di luar kartu, paling terang di ~42% tinggi)
const SIDE_GLOW = true;
const GLOW_GAP = 1.5;
const GLOW_BLUR = 0;
const GLOW_ALPHA = 1;
const GLOW_FADE =
  "linear-gradient(to bottom, " +
  "rgba(0,0,0,0) 8%, rgba(0,0,0,0.25) 15%, rgba(0,0,0,1) 42%, rgba(0,0,0,0.1) 76%, rgba(0,0,0,0) 86%)";

const BACKDROPS = {
  olive:
    "radial-gradient(60% 40% at 100% 12%, rgba(48,36,32,0.5) 0%, rgba(48,36,32,0) 100%), " +
    "radial-gradient(55% 45% at 0% 22%, rgba(214,200,194,0.42) 0%, rgba(214,200,194,0) 100%), " +
    "linear-gradient(180deg, rgb(178,178,183) 0%, rgb(167,171,177) 17%, rgb(108,106,96) 55%, rgb(91,88,74) 65%, rgb(82,79,67) 70%, rgb(87,85,73) 81%, rgb(67,67,61) 100%)",
  slate:
    "radial-gradient(70% 50% at 0% 100%, rgba(150,158,160,0.55) 0%, rgba(150,158,160,0) 100%), " +
    "radial-gradient(60% 45% at 100% 0%, rgba(66,80,94,0.6) 0%, rgba(66,80,94,0) 100%), " +
    "linear-gradient(180deg, rgb(80,93,106) 0%, rgb(96,106,115) 55%, rgb(112,118,122) 100%)",
};
const DESKTOP_BACKDROP_BG = BACKDROPS[LOOK];

// ===== TEMA KACA DESKTOP =====
const THEME = {
  text: "text-white",
  cardTint: "rgba(76, 64, 56, 0.50)",
  cardHover: "rgba(98, 84, 74, 0.58)",
  pillTint: "rgba(62, 52, 45, 0.55)",
  pillHover: "rgba(86, 74, 65, 0.62)",
  rim: "linear-gradient(180deg, rgba(255,255,255,0.50) 0%, rgba(255,255,255,0.18) 40%, rgba(255,255,255,0.12) 70%, rgba(255,255,255,0.30) 100%)",
  rimWidth: 1,
  shadow:
    "inset 0 1px 0 rgba(255,255,255,0.22), inset 0 -2px 3px -1px rgba(0,0,0,0.25), 0 20px 40px -12px rgba(0,0,0,0.30)",
  tileColors: [
    "linear-gradient(160deg,#5b9be6 0%,#2f6fc4 100%)",
    "linear-gradient(160deg,#e2c08c 0%,#9d7a4a 100%)",
    "linear-gradient(135deg,#ffe9dc 0%,#ffa57a 100%)",
  ],
  arrowPill: 44,
  gridWidth: "min(80vw, 940px, 120vh)",
};

const GLASS =
  LOOK === "slate"
    ? {
        cardTint: "rgba(50, 50, 56, 0.55)",
        cardHover: "rgba(66, 66, 73, 0.62)",
        pillTint: "rgba(44, 44, 50, 0.58)",
        pillHover: "rgba(60, 60, 67, 0.64)",
        rim: "linear-gradient(rgba(0,0,0,0.28), rgba(0,0,0,0.28))",
        shadow: "0 20px 40px -14px rgba(0,0,0,0.28)",
        sheen: false,
      }
    : {
        cardTint: THEME.cardTint,
        cardHover: THEME.cardHover,
        pillTint: THEME.pillTint,
        pillHover: THEME.pillHover,
        rim: THEME.rim,
        shadow: THEME.shadow,
        sheen: true,
      };

// Garis putih tipis di luar kartu (cahaya samping). Radius = radius kartu.
const GLOW_PAD = 8;
function SideGlow({ radius }: { radius: number }) {
  if (!SIDE_GLOW) return null;
  return (
    <div
      aria-hidden="true"
      className="absolute pointer-events-none"
      style={{ inset: -(GLOW_GAP + GLOW_PAD), WebkitMaskImage: GLOW_FADE, maskImage: GLOW_FADE }}
    >
      <div
        className="absolute"
        style={{
          inset: GLOW_PAD,
          filter: GLOW_BLUR > 0 ? `drop-shadow(0 0 ${GLOW_BLUR}px rgba(255,255,255,0.5))` : undefined,
        }}
      >
        <span
          className="absolute inset-0"
          style={{
            borderRadius: radius + GLOW_GAP,
            padding: 1,
            background: `rgba(255,255,255,${GLOW_ALPHA})`,
            WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
            WebkitMaskComposite: "xor",
            maskComposite: "exclude",
          }}
        />
      </div>
    </div>
  );
}

// Tema terang untuk submenu mobile (mengikuti varian terang Cleo)
const MOBILE_LIGHT = {
  text: "#ffffff",
  cardTint: "rgba(76, 36, 32, 0.30)",
  cardHover: "rgba(76, 36, 32, 0.40)",
  pillTint: "rgba(50, 34, 28, 0.42)",
  pillHover: "rgba(50, 34, 28, 0.52)",
  rim: "linear-gradient(180deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.18) 40%, rgba(255,255,255,0.12) 70%, rgba(255,255,255,0.30) 100%)",
  rimWidth: 1,
  shadow:
    "inset 0 1px 0 rgba(255,255,255,0.22), inset 0 -2px 3px -1px rgba(0,0,0,0.25), 0 18px 36px -14px rgba(0,0,0,0.30)",
  tileColors: THEME.tileColors,
};

// Tema submenu mobile di atas halaman TERANG (kaca putih tembus, teks cokelat)
const MOBILE_PAPER = {
  text: "#4a2523",
  cardTint: "rgba(255, 255, 255, 0.20)",
  cardHover: "rgba(255, 255, 255, 0.30)",
  pillTint: "rgba(255, 255, 255, 0.24)",
  pillHover: "rgba(255, 255, 255, 0.34)",
  rim: "linear-gradient(180deg, rgba(255,255,255,0.75) 0%, rgba(255,255,255,0.22) 40%, rgba(58,29,19,0.06) 70%, rgba(58,29,19,0.14) 100%)",
  rimWidth: 1,
  shadow: "inset 0 1px 0 rgba(255,255,255,0.45), 0 18px 36px -14px rgba(58,29,19,0.22)",
  tileColors: THEME.tileColors,
};

// Menggambar titik halftone di atas video: tiap frame video diperkecil jadi grid kecil,
// lalu bagian ikon (bukan latar) diberi titik putih (makin kuat = titik makin besar).
// Loop hanya menggambar saat video sedang jalan; saat diam, frame digambar lewat event
// loadeddata / seeked / ended.
function HalftoneOverlay({
  videoRef,
  src,
  size,
  animate,
  cfg,
}: {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  src: string | undefined;
  size: number;
  animate: boolean;
  cfg: HalftoneCfg;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    const ctx = canvas.getContext("2d");

    const N = Math.max(8, cfg.cells);
    const cell = size / N;
    const sample = document.createElement("canvas");
    sample.width = sample.height = N;
    const sctx = sample.getContext("2d", { willReadFrequently: true });
    if (!ctx || !sctx) return;

    let raf = 0;
    let last = 0;
    let stopped = false;
    // hasil deteksi latar (mode luma), dikunci dari frame pertama supaya tidak berkedip
    let inverted: boolean | null = typeof cfg.invert === "boolean" ? cfg.invert : null;
    const interval = 1000 / cfg.fps;

    const draw = () => {
      const v = videoRef.current;
      if (!v || v.readyState < 2 || !v.videoWidth) return;
      try {
        // potong bagian tengah video supaya sama dengan object-cover (kotak)
        const vw = v.videoWidth;
        const vh = v.videoHeight;
        const sq = Math.min(vw, vh);
        sctx.drawImage(v, (vw - sq) / 2, (vh - sq) / 2, sq, sq, 0, 0, N, N);
        const data = sctx.getImageData(0, 0, N, N).data;

        // kecerahan tiap sel (0..1) + nilai terendah/tertinggi untuk kontras otomatis
        const lums = new Float32Array(N * N);
        let lo = 1;
        let hi = 0;
        for (let j = 0; j < N * N; j++) {
          const i = j * 4;
          const lum = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
          lums[j] = lum;
          if (lum < lo) lo = lum;
          if (lum > hi) hi = lum;
        }

        // strength[j] = seberapa "ikon" sel itu (0..1), sudah diratakan kontrasnya
        const strength = new Float32Array(N * N);

        if (cfg.mode === "diff") {
          // Warna latar = median kecerahan sel di cincin terluar video.
          const ring: number[] = [];
          for (let t = 0; t < N; t++) {
            ring.push(lums[t], lums[(N - 1) * N + t], lums[t * N], lums[t * N + (N - 1)]);
          }
          ring.sort((a, b) => a - b);
          const bg = ring[Math.floor(ring.length / 2)];
          let maxDiff = 0;
          for (let j = 0; j < N * N; j++) {
            const d = Math.abs(lums[j] - bg);
            strength[j] = d;
            if (d > maxDiff) maxDiff = d;
          }
          const span = cfg.autoContrast ? Math.max(maxDiff, 0.15) : 1;
          for (let j = 0; j < N * N; j++) strength[j] = Math.min(strength[j] / span, 1);
        } else {
          const useAuto = cfg.autoContrast && hi - lo > 0.05;
          const span = useAuto ? hi - lo : 1;
          const base = useAuto ? lo : 0;

          // Deteksi latar: rata-rata kecerahan 4 sudut (blok 3x3 tiap sudut).
          if (inverted === null) {
            const m = Math.min(3, N);
            let sum = 0;
            let cnt = 0;
            for (let dy = 0; dy < m; dy++) {
              for (let dx = 0; dx < m; dx++) {
                sum += lums[dy * N + dx];
                sum += lums[dy * N + (N - 1 - dx)];
                sum += lums[(N - 1 - dy) * N + dx];
                sum += lums[(N - 1 - dy) * N + (N - 1 - dx)];
                cnt += 4;
              }
            }
            const corner = (sum / cnt - base) / span;
            inverted = corner > 0.5;
          }
          for (let j = 0; j < N * N; j++) {
            let lum = (lums[j] - base) / span;
            if (inverted) lum = 1 - lum;
            strength[j] = lum;
          }
        }

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, size, size);
        ctx.fillStyle = `rgb(${cfg.color})`;
        for (let y = 0; y < N; y++) {
          for (let x = 0; x < N; x++) {
            const k = (strength[y * N + x] - cfg.threshold) / (1 - cfg.threshold);
            if (k <= 0) continue;
            const r = cell * cfg.maxScale * Math.pow(Math.min(k, 1), cfg.gamma);
            if (r < cfg.minRadius) continue;
            ctx.beginPath();
            ctx.arc((x + 0.5) * cell, (y + 0.5) * cell, r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } catch {
        // video dari domain lain (CORS) tidak bisa dibaca: hentikan efeknya, video tetap tampil
        stopped = true;
        cancelAnimationFrame(raf);
      }
    };

    const loop = (t: number) => {
      if (stopped) return;
      raf = requestAnimationFrame(loop);
      if (t - last < interval) return;
      last = t;
      const v = videoRef.current;
      if (!v || v.paused || v.ended) return; // diam = tidak perlu gambar ulang
      draw();
    };

    const v = videoRef.current;
    // frame diam (awal, setelah seek, setelah selesai) digambar lewat event
    const events = ["loadeddata", "seeked", "ended"] as const;
    events.forEach((e) => v?.addEventListener(e, draw));
    draw();
    if (animate) raf = requestAnimationFrame(loop);

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      events.forEach((e) => v?.removeEventListener(e, draw));
    };
  }, [videoRef, src, size, animate, cfg]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none"
      style={{ width: size, height: size }}
    />
  );
}

function TileIcon({ title, route, size, warm = false, tint, radius = 0.27 }: {
  title: string; route: string; size: number; warm?: boolean; tint?: string; radius?: number;
}) {
  const t = title.toLowerCase();
  const isCompany = /profil|profile|company|perusahaan|公司/.test(t);
  const Icon = isCompany
    ? Building2
    : /sejarah|history|visi|vision|misi|mission|value/.test(t)
    ? BookOpen
    : /client|klien|testimon/.test(t)
    ? Users
    : /karir|career|lowongan|job|职业|招聘/.test(t)
    ? Briefcase
    : Sparkles;
  const img = TILE_IMAGES[route];

  const isCareer = !isCompany && /karir|career|lowongan|job|职业|招聘/.test(t);
  const isClient = !isCompany && /client|klien|testimon/.test(t);
  const reduceMotion = useReducedMotion();
  const sources = isCompany ? [COMPANY_VIDEO] : isCareer ? CAREER_VIDEOS : isClient ? CLIENT_VIDEOS : [];
  const cfg = isCompany ? COMPANY_HALFTONE : isClient ? CLIENT_HALFTONE : CAREER_HALFTONE;
  const [srcIdx, setSrcIdx] = useState(0); // gagal dimuat -> coba sumber berikutnya
  const videoSrc = sources[srcIdx];
  const videoFailed = !videoSrc;
  const showVideo = !videoFailed;
  const bg = showVideo && DOTS_ON_VIDEO ? (isCareer ? CAREER_TILE_BG : isClient ? CLIENT_TILE_BG : VIDEO_TILE_BG) : tint;
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = true; // autoplay hanya boleh kalau muted

    // ----- Mode lama: autoplay -----
    if (!PLAY_ON_HOVER) {
      if (reduceMotion) v.pause();
      else v.play().catch(() => {});
      return;
    }

    // ----- Mode hover / sentuh -----
    // Mouse : diam di frame terakhir, putar dari awal saat kursor masuk, balik diam saat keluar.
    // Sentuh: tidak ada hover, jadi diputar SEKALI otomatis begitu kartu muncul (seperti Cleo di HP),
    //         lalu diam di frame terakhir. Tap/tekan memutarnya lagi.
    const canHover = window.matchMedia("(hover: hover)").matches;
    const rest = () => {
      v.pause();
      if (v.duration && isFinite(v.duration)) {
        v.currentTime = Math.max(0, v.duration - REST_FROM_END);
      }
    };
    const play = () => {
      if (reduceMotion) return;
      v.currentTime = 0;
      v.play().catch(() => {});
    };
    let autoTimer: ReturnType<typeof setTimeout> | null = null;
const init = () => {
  if (autoTimer) clearTimeout(autoTimer);
  if (reduceMotion) return rest();
  if (canHover && !AUTOPLAY_ON_OPEN) return rest(); // perilaku lama: diam sampai di-hover
  if (canHover) {
    // desktop: tunggu kartu selesai muncul, lalu putar sekali
    autoTimer = setTimeout(play, AUTOPLAY_DELAY);
    return;
  }
  play(); // HP: langsung putar
};
v.pause();
if (v.readyState >= 1) init();
v.addEventListener("loadedmetadata", init);

    const card = v.closest(".group");
const onLeave = () => {
  if (canHover) rest(); // di sentuh biarkan putaran selesai sendiri
};
if (card && !reduceMotion && REPLAY_ON_HOVER) {
  card.addEventListener("mouseenter", play);
  card.addEventListener("mouseleave", onLeave);
  card.addEventListener("touchstart", play, { passive: true });
}
    return () => {
  if (autoTimer) clearTimeout(autoTimer);
  v.removeEventListener("loadedmetadata", init);
  card?.removeEventListener("mouseenter", play);
  card?.removeEventListener("mouseleave", onLeave);
  card?.removeEventListener("touchstart", play);
};
  }, [reduceMotion, videoSrc, videoFailed]);

  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: EASE, delay: 0.1 }}
      className={`relative flex-shrink-0 flex items-center justify-center overflow-hidden bg-gradient-to-br ${
        warm ? "from-[#8a6552] to-[#3a1d13]" : "from-[#eadccb] to-[#a08c7d]"
      } shadow-[inset_0_1px_0_rgba(255,255,255,0.5)]`}
      style={{ width: size, height: size, borderRadius: size * radius, ...(bg ? { background: bg } : {}) }}
    >
      {showVideo ? (
        <video
          key={videoSrc}
          ref={videoRef}
          src={videoSrc}
          autoPlay={!PLAY_ON_HOVER && !reduceMotion}
          loop={!PLAY_ON_HOVER && !PLAY_ONCE}
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          onError={() => setSrcIdx((i) => i + 1)}
          className={`absolute inset-0 h-full w-full object-cover pointer-events-none ${DOTS_ON_VIDEO ? "opacity-0" : ""}`}
        />
      ) : img ? (
        <img src={img} alt="" className="w-full h-full object-cover" />
      ) : (
        <Icon className="text-white" style={{ width: size * 0.42, height: size * 0.42 }} strokeWidth={1.5} />
      )}
      {showVideo && DOTS_ON_VIDEO && (
        <HalftoneOverlay videoRef={videoRef} src={videoSrc} size={size} animate={!reduceMotion} cfg={cfg} />
      )}
      {!showVideo && (
        <motion.span
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.95) 1px, transparent 1.5px)",
            backgroundSize: "5px 5px",
          }}
          initial={{ opacity: 1 }}
          animate={{ opacity: 0.28 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        />
      )}
    </motion.span>
  );
}

type SubLink = { title: string; href: string };

// Skala ukuran mengikuti lebar layar (ukuran dasar contoh = lebar 502px)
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

// Ukuran jendela browser (dipakai desktop untuk menghitung lebar kartu)
function useViewport() {
  const get = () =>
    typeof window === "undefined"
      ? { w: 1440, h: 900 }
      : { w: window.innerWidth, h: window.innerHeight };
  const [v, setV] = useState(get);
  useEffect(() => {
    const on = () => setV(get());
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return v;
}

export function SubMenuTiles({
  links,
  resolveRoute,
  onNavigate,
  light = false,
}: {
  links: SubLink[];
  resolveRoute: (href: string, title: string) => string;
  onNavigate: () => void;
  light?: boolean; // true = menu di atas halaman terang (kaca putih, teks cokelat)
}) {
  const T = light ? MOBILE_PAPER : MOBILE_LIGHT;
  const k = useCleoScale();
  const px = (n: number) => Math.round(n * k);

  const wide = links[0];
  const tiles = links.slice(1, 3);
  const pills = links.slice(3);
  const gap = px(14);

  const label = (extra?: React.CSSProperties): React.CSSProperties => ({
    fontSize: px(18),
    fontWeight: 300,
    lineHeight: 1.25,
    letterSpacing: "0.01em",
    color: T.text,
    ...extra,
  });
  const glass = (pill = false) => ({
    tint: pill ? T.pillTint : T.cardTint,
    hoverTint: pill ? T.pillHover : T.cardHover,
    rim: T.rim,
    rimWidth: T.rimWidth,
  });
  const tint = (i: number) => T.tileColors[i % T.tileColors.length];
  const arrow = (size: number) => (
    <span className="relative flex flex-shrink-0">
      <DotArrow size={size} isLight={light} />
    </span>
  );
  const reveal = (i: number) => ({
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.35, ease: EASE, delay: 0.04 + i * 0.05 },
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap }}>
      {wide && (
        <motion.div {...reveal(0)}>
          <LiquidGlass
            as={Link}
            to={resolveRoute(wide.href, wide.title)}
            onClick={onNavigate}
            {...glass()}
            className="group flex items-center cursor-pointer active:scale-[0.985]"
            style={{
              height: px(178),
              borderRadius: px(56),
              padding: `0 ${px(40)}px 0 ${px(41)}px`,
              gap: px(16),
              boxShadow: T.shadow,
              backdropFilter: "none", // overlay induk sudah memburamkan; blur ganda bikin kartu keruh
              WebkitBackdropFilter: "none",
              color: T.text,
            }}
          >
            <TileIcon title={wide.title} route={resolveRoute(wide.href, wide.title)} size={px(102)} tint={tint(0)} />
            <span className="relative flex-1 text-center" style={label()}>
              {wide.title}
            </span>
            {arrow(px(30))}
          </LiquidGlass>
        </motion.div>
      )}

      {tiles.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: tiles.length > 1 ? "1fr 1fr" : "1fr", gap }}>
          {tiles.map((sub, i) => (
            <motion.div key={`${sub.href}-${i}`} {...reveal(i + 1)}>
              <LiquidGlass
                as={Link}
                to={resolveRoute(sub.href, sub.title)}
                onClick={onNavigate}
                {...glass()}
                className="group flex flex-col items-center justify-between text-center cursor-pointer active:scale-[0.985]"
                style={{
                  height: px(285),
                  borderRadius: px(56),
                  padding: `${px(40)}px ${px(12)}px ${px(38)}px`,
                  boxShadow: T.shadow,
              backdropFilter: "none", // overlay induk sudah memburamkan; blur ganda bikin kartu keruh
              WebkitBackdropFilter: "none",
                  color: T.text,
                }}
              >
                <TileIcon title={sub.title} route={resolveRoute(sub.href, sub.title)} size={px(102)} tint={tint(i + 1)} />
                <span className="relative px-1" style={label()}>
                  {sub.title}
                </span>
                {arrow(px(30))}
              </LiquidGlass>
            </motion.div>
          ))}
        </div>
      )}

      {pills.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap }}>
          {pills.map((sub, i) => (
            <motion.div
              key={`${sub.href}-${i}`}
              {...reveal(i + 3)}
              style={pills.length === 1 ? { gridColumn: "1 / -1" } : undefined}
            >
              <LiquidGlass
                as={Link}
                to={resolveRoute(sub.href, sub.title)}
                onClick={onNavigate}
                {...glass(true)}
                className="group flex items-center justify-between cursor-pointer active:scale-[0.985]"
                style={{
                  height: px(105),
                  borderRadius: 9999,
                  padding: `0 ${px(22)}px 0 ${px(31)}px`,
                  gap: px(8),
                  boxShadow: T.shadow,
              backdropFilter: "none", // overlay induk sudah memburamkan; blur ganda bikin kartu keruh
              WebkitBackdropFilter: "none",
                  color: T.text,
                }}
              >
                <span className="relative min-w-0" style={label({ fontSize: px(17) })}>
                  {sub.title}
                </span>
                {arrow(px(30))}
              </LiquidGlass>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

type DesktopProps = {
  links: SubLink[];
  resolveRoute: (href: string, title: string) => string;
  onNavigate: () => void;
};

// Pembungkus: menambah latar gradasi ala Cleo di belakang kartu (bisa dimatikan lewat CLEO_BACKDROP).
export function DesktopTiles(props: DesktopProps) {
  return (
    <>
      {CLEO_BACKDROP && (
        <div
          aria-hidden="true"
          className="fixed inset-0 -z-10 pointer-events-none"
          style={{ background: DESKTOP_BACKDROP_BG, opacity: BACKDROP_OPACITY }}
        />
      )}
      <DesktopTilesInner {...props} />
    </>
  );
}

function DesktopTilesInner({ links, resolveRoute, onNavigate }: DesktopProps) {
  // ---------- State hover: card mana yang aktif ----------
  const [active, setActive] = useState<string | null>(null);
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (leaveTimer.current) clearTimeout(leaveTimer.current);
    },
    []
  );

  const enter = (key: string) => {
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
    setActive(key);
  };
  const leave = () => {
    // jeda singkat supaya tidak berkedip saat kursor lewat celah antar card
    leaveTimer.current = setTimeout(() => setActive(null), 60);
  };

  // card aktif tajam, sisanya blur + redup
  const stateCls = (key: string) =>
    active === null || active === key ? "" : "blur-[7px] opacity-60";

  const base = `group relative block cursor-pointer ${THEME.text}`;
  const wrap = (key: string) =>
    `relative h-full w-full transition-[transform,filter,opacity] duration-300 hover:scale-[1.015] active:scale-[0.985] ${stateCls(key)}`;
  const gap = "gap-[clamp(14px,2.6vw,32px)]";

  // ---------- Lebar kartu (dihitung ulang dari ukuran jendela) ----------
  const vp = useViewport();
  const gapPx = Math.min(Math.max(vp.w * 0.026, 14), 32);
  const gridW = Math.min(vp.w * 0.8, 940, vp.h * 1.2);
  const cwGrid = (gridW - 2 * gapPx) / 3;
  const cwSingle = Math.min(Math.max(vp.w * 0.26, 220), 340); // kartu tunggal (fallback 1-2 menu)

  const metrics = (cw: number) => ({
    radius: Math.round(cw * CARD.radius),
    tile: Math.round(cw * CARD.tile),
    padY: Math.round(cw * CARD.padY),
    arrow: Math.round(cw * CARD.arrow),
    font: Math.max(14, Math.round(cw * CARD.font)),
  });

  const reveal = (i: number) => ({
    initial: { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.4, ease: EASE, delay: 0.05 + i * 0.06 },
  });

  const isPillLink = (s: SubLink) => /client|klien|testimon/i.test(s.title);
  const items = [...links.filter((s) => !isPillLink(s)), ...links.filter(isPillLink)];
  const n = items.length;

  // ---------- Card vertikal ----------
  const bentoCard = (sub: SubLink, i: number, place: string, cw: number = cwGrid) => {
    const route = resolveRoute(sub.href, sub.title);
    const key = `${sub.href}-${i}`;
    const m = metrics(cw);
    return (
      <motion.div
        key={key}
        {...reveal(i)}
        onMouseEnter={() => enter(key)}
        onMouseLeave={leave}
        className={`${place} min-h-0 min-w-0`}
      >
        <div className={wrap(key)}>
          <SideGlow radius={m.radius} />
          <LiquidGlass
            as={Link}
            to={route}
            onClick={onNavigate}
            tint={GLASS.cardTint}
            hoverTint={GLASS.cardHover}
            rim={GLASS.rim}
            rimWidth={THEME.rimWidth}
            sheen={GLASS.sheen}
            style={{
              boxShadow: GLASS.shadow,
              borderRadius: m.radius,
              paddingTop: m.padY,
              paddingBottom: m.padY,
            }}
            className={`${base} h-full w-full px-5 flex flex-col items-center justify-between text-center`}
          >
            <TileIcon
              title={sub.title}
              route={route}
              size={m.tile}
              radius={CARD.tileRadius}
              warm
              tint={THEME.tileColors[i % THEME.tileColors.length]}
            />
            <span className="font-light leading-snug tracking-wide px-2" style={{ fontSize: m.font }}>
              {sub.title}
            </span>
            <DotArrow size={m.arrow} />
          </LiquidGlass>
        </div>
      </motion.div>
    );
  };

  // ---------- Pill ----------
  const pillItem = (sub: SubLink, i: number, place: string) => {
    const route = resolveRoute(sub.href, sub.title);
    const key = `${sub.href}-${i}`;
    return (
      <motion.div
        key={key}
        {...reveal(i)}
        onMouseEnter={() => enter(key)}
        onMouseLeave={leave}
        className={`${place} min-h-0 min-w-0`}
      >
        <div className={wrap(key)}>
          <SideGlow radius={9999} />
          <LiquidGlass
            as={Link}
            to={route}
            onClick={onNavigate}
            tint={GLASS.pillTint}
            hoverTint={GLASS.pillHover}
            rim={GLASS.rim}
            rimWidth={THEME.rimWidth}
            sheen={GLASS.sheen}
            style={{ boxShadow: GLASS.shadow }}
            className={`${base} h-full w-full rounded-full px-[9%] flex items-center justify-between gap-4 text-[clamp(16px,1.9vw,24px)] font-light whitespace-nowrap`}
          >
            <span>{sub.title}</span>
            <DotArrow size={THEME.arrowPill} />
          </LiquidGlass>
        </div>
      </motion.div>
    );
  };

  // ---------- Layout bento (3 s/d 5 menu) ----------
  if (n >= 3 && n <= 5) {
    const tall = items[0];
    const mids = items.slice(1, 3);
    const pills = items.slice(3);
    const hasPills = pills.length > 0;

    return (
      <div
        className={`grid grid-cols-3 ${gap} mx-auto`}
        style={{
          width: THEME.gridWidth,
          aspectRatio: "1110 / 548",
          gridTemplateRows: "380fr 138fr",
        }}
      >
        {bentoCard(tall, 0, "col-start-1 row-start-1 row-span-2")}
        {bentoCard(mids[0], 1, `col-start-2 row-start-1 ${hasPills ? "" : "row-span-2"}`)}
        {bentoCard(mids[1], 2, `col-start-3 row-start-1 ${hasPills ? "" : "row-span-2"}`)}

        {pills.length === 1 && pillItem(pills[0], 3, "col-start-2 col-span-2 row-start-2")}
        {pills.length === 2 && (
          <>
            {pillItem(pills[0], 3, "col-start-2 row-start-2")}
            {pillItem(pills[1], 4, "col-start-3 row-start-2")}
          </>
        )}
      </div>
    );
  }

  // ---------- Fallback 1-2 menu ----------
  if (n < 3) {
    return (
      <div className={`flex items-stretch justify-center ${gap}`}>
        {items.map((sub, i) =>
          bentoCard(sub, i, "w-[clamp(220px,26vw,340px)] h-[clamp(320px,46vh,420px)]", cwSingle)
        )}
      </div>
    );
  }

  // ---------- Fallback > 5 menu ----------
  return (
    <div className={`grid grid-cols-3 ${gap}`}>
      {items.map((sub, i) => bentoCard(sub, i, "h-[clamp(220px,30vh,280px)]"))}
    </div>
  );
}