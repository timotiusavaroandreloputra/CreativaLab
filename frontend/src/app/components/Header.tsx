import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { DotIcon, DotPlus, DotArrow } from "./ui/DotIcons";
import { useLocation, useNavigate } from "react-router";
import { ChevronDown } from "lucide-react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useMotionValueEvent,
  useReducedMotion,
} from "framer-motion";
import { useTranslation } from "react-i18next";
import { MULTILINGUAL_MENU_DATA, LANGUAGES } from "./menuData";
import { goHomeWithLoader } from "./PageLoader";

// Komponen yang telah dipisah (Import dari folder UI)
import LiquidGlass from "./ui/LiquidGlass";
import { SubMenuTiles, DesktopTiles } from "./ui/MenuTiles";

// Easing Apple-style smooth
const EASE = [0.16, 1, 0.3, 1] as const;
// Easing khusus saat menutup overlay: ease-in-out supaya fade-nya terasa, tidak "jatuh" di awal
const EXIT_EASE = [0.4, 0, 0.2, 1] as const;
const EASE_CSS = "cubic-bezier(0.16, 1, 0.3, 1)";
const U = "calc(var(--u) * ";

// true  = tombol bahasa (desktop) / hamburger (mobile) ikut sembunyi saat scroll turun
// false = tetap diam seperti tombol "Get the app" di Cleo
const HIDE_RIGHT_ON_SCROLL = true;
const MOBILE_TOP = "max(1.25rem,4vw,env(safe-area-inset-top))";

// true = saat halaman dimuat (mobile), logo & tombol menu mulai terang lalu menggelap (meniru Cleo)
const INTRO_FLASH = true;

// Warna teks navbar: gelap (di atas latar terang) & putih (di atas latar gelap)
const INK_DARK = "text-[#3a1d13]";
const INK_WHITE = "text-white";
// Lama peralihan warna teks saat navbar melewati batas section
const INK_FADE = "transition-colors duration-300 ease-out";

const glassPanel = "bg-black/40 backdrop-blur-xl backdrop-saturate-150 border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_16px_40px_rgba(0,0,0,0.2)]";

// Garis tepi gelap 1px untuk semua elemen kaca di menu mobile (card, chip logo, tombol bahasa).
// Naikkan 0.38 untuk garis yang lebih tegas.
const HAIRLINE = "rgba(51,29,31,0.38)";

const MENU = {
  // Latar menu mobile = gradasi vertikal + dua "bercak" lembut (gelap di kanan atas, terang di kiri),
  // supaya kaca (backdrop blur) di card punya sesuatu untuk diburamkan, seperti di Cleo.
  // Ubah angka alpha (0.5 / 0.42) untuk menguatkan/melemahkan bercak.
  bg:
    "radial-gradient(75% 24% at 100% 12%, rgba(48,36,32,0.5) 0%, rgba(48,36,32,0) 100%), " +
    "radial-gradient(60% 28% at 0% 22%, rgba(214,200,194,0.42) 0%, rgba(214,200,194,0) 100%), " +
    "linear-gradient(180deg, rgb(178,178,183) 0%, rgb(167,171,177) 17%, rgb(108,106,96) 55%, rgb(91,88,74) 65%, rgb(82,79,67) 70%, rgb(87,85,73) 81%, rgb(67,67,61) 100%)",
  // Semua elemen kaca memakai hue yang sama dengan card (cokelat-mauve), bukan abu netral
  cardTint: "rgba(76, 36, 32, 0.30)",
  chipTint: "rgba(76, 36, 32, 0.30)", // logo & tombol close
  chipHover: "rgba(76, 36, 32, 0.42)",
  divider: "rgba(60, 30, 26, 0.28)",
};

// ===== LATAR MENU MOBILE = KACA BERBLUR DARI HALAMAN ASLI (seperti Cleo) =====
// Overlay tidak lagi gradasi solid. Dia memburamkan halaman yang sedang kamu lihat, jadi warnanya
// ikut posisi: di atas hero gelap -> kaca gelap + teks putih, di atas section terang -> kaca terang + teks cokelat.
// Tema dipilih sekali saat menu dibuka (lihat pageIsLight).
const OVERLAY_BLUR = "blur(20px) saturate(1.25)"; // blur latar DI LUAR kartu (di dalam kartu halaman dibiarkan jelas)
const CARD_BLUR = "blur(1.5px)";                 // blur DI DALAM kartu. Kecil = tulisan di balik kartu masih terbaca (seperti Cleo)
const MENU_DARK = {
  overlay: "linear-gradient(180deg, rgba(58,52,50,0.34) 0%, rgba(34,31,29,0.5) 100%)",
  ink: "#ffffff",
  cardTint: "rgba(76,36,32,0.45)",
  barTint: MENU.cardTint,
  chipTint: MENU.chipTint,
  chipHover: MENU.chipHover,
  divider: MENU.divider,
  hairline: HAIRLINE,
  listTint: "rgba(76,36,32,0.62)",
};
const MENU_LIGHT = {
  // Abu hangat (bukan putih): tint abu-cokelat menggelapkan halaman terang yang diburamkan,
  // atas sedikit lebih gelap, bawah gelap kecokelatan (tempat tombol bahasa), seperti Cleo.
  overlay:
    "linear-gradient(180deg, rgba(80,76,72,0.34) 0%, rgba(122,115,109,0.34) 16%, rgba(122,115,109,0.34) 74%, rgba(70,46,42,0.62) 90%, rgba(46,28,25,0.88) 100%)",
  ink: "#4a2523",
  // Kartu = kaca abu yang menyamarkan (bukan menutup) tulisan di belakang. Naikkan alpha 0.80 = tulisan makin samar.
  cardTint: "rgba(196,192,187,0.80)",
  barTint: "rgba(255,255,255,0.10)",
  chipTint: "rgba(255,255,255,0.22)",
  chipHover: "rgba(255,255,255,0.34)",
  divider: "rgba(58,29,19,0.22)",
  hairline: "rgba(58,29,19,0.14)",
  listTint: "rgba(205,202,198,0.88)",
};
type MenuTheme = typeof MENU_DARK;

// Cahaya putih hanya di ujung kiri & kanan nav (tepi atas/bawah polos).
// Ukuran memudarnya mengikuti tinggi nav (var(--u)), jadi tetap pas di semua bahasa.
const RIM_CAPS =
  "linear-gradient(to right, " +
  "rgba(255,255,255,1) 0, " +
  "rgba(255,255,255,0.85) calc(var(--u) * 1.8), " +
  "rgba(255,255,255,0.62) calc(var(--u) * 4.5), " +
  "rgba(255,255,255,0.4) calc(var(--u) * 9.4), " +
  "rgba(255,255,255,0.15) calc(var(--u) * 16.6), " +
  "rgba(255,255,255,0) calc(var(--u) * 29.4), " +
  "rgba(255,255,255,0) calc(100% - var(--u) * 29.4), " +
  "rgba(255,255,255,0.15) calc(100% - var(--u) * 16.6), " +
  "rgba(255,255,255,0.4) calc(100% - var(--u) * 9.4), " +
  "rgba(255,255,255,0.62) calc(100% - var(--u) * 4.5), " +
  "rgba(255,255,255,0.85) calc(100% - var(--u) * 1.8), " +
  "rgba(255,255,255,1) 100%)";
// Cahaya putih di pil highlight: dua titik cahaya elips (kiri atas & kanan bawah).
// Ukuran dalam var(--u), tinggi pil = 48 unit, jadi tetap proporsional di semua layar.
const RIM_SPOT =
  "rgba(255,255,255,1) 0%, rgba(255,255,255,0.9) 20%, rgba(255,255,255,0.7) 33%, rgba(255,255,255,0.5) 46.5%, rgba(255,255,255,0.35) 66.5%, rgba(255,255,255,0.1) 86.5%, rgba(255,255,255,0) 100%";

const RIM_PILL =
  `radial-gradient(calc(var(--u) * 58.8) calc(var(--u) * 12) at calc(var(--u) * 42.7) 0, ${RIM_SPOT}), ` +
  `radial-gradient(calc(var(--u) * 58.8) calc(var(--u) * 12) at calc(100% - var(--u) * 42.7) 100%, ${RIM_SPOT})`;

// Garis tepi tombol hamburger: tipis, terang di KIRI & KANAN saja, hilang di atas & bawah
// (meniru contoh). Ketebalan diatur lewat rimWidth di tombolnya.
const SIDE_RIM_ALPHA = [0, 0.029, 0.148, 0.353, 0.586, 0.77, 0.84, 0.77, 0.586, 0.353, 0.148, 0.029, 0];
const SIDE_RIM =
  "conic-gradient(from 0deg, " +
  [
    ...SIDE_RIM_ALPHA.map((a, i) => `rgba(255,255,255,${a}) ${i * 15}deg`),
    ...SIDE_RIM_ALPHA.map((a, i) => `rgba(255,255,255,${a}) ${180 + i * 15}deg`),
  ].join(", ") +
  ")";
// Garis tepi logo (pil): putih tipis hanya di tepi KIRI & KANAN, memudar ke tengah (px, bukan %).
// Atas & bawah polos. Ubah angka px untuk memanjang/memendekkan pudarnya.
const LOGO_RIM =
  "linear-gradient(to right, " +
  "rgba(255,255,255,1) 0, rgba(255,255,255,0.7) 5px, rgba(255,255,255,0.35) 12px, rgba(255,255,255,0.1) 20px, rgba(255,255,255,0) 30px, " +
  "rgba(255,255,255,0) calc(100% - 30px), rgba(255,255,255,0.1) calc(100% - 20px), rgba(255,255,255,0.35) calc(100% - 12px), rgba(255,255,255,0.7) calc(100% - 5px), rgba(255,255,255,1) 100%)";
// ===== Versi LATAR TERANG: garis tepi gelap tipis, SIMETRIS kiri & kanan =====
const LIGHT_RIM_RGB = "30,30,30";
const LIGHT_RIM_PEAK = 0.55;      // lebih pekat dari semula (0.34), tapi tidak setebal versi 0.62 + 2px
const LIGHT_RIM_WIDTH = 1;        // kembali ke 1px
const LIGHT_RIM_CENTER = 86;      // sudut puncak (0 = atas, 90 = tengah samping), sedikit di atas tengah
const LIGHT_RIM_SIGMA_UP = 40;    // panjang pudar ke arah atas (derajat)
const LIGHT_RIM_SIGMA_DOWN = 36;  // panjang pudar ke arah bawah

// Hitung alpha pada sudut a (0..360) dengan CERMIN sempurna terhadap sumbu vertikal:
// sudut 270 (kiri) diperlakukan sama persis dengan 90 (kanan).
const lightRimAlpha = (a: number) => {
  const m = a <= 180 ? a : 360 - a; // 0..180, jarak dari atas
  const d = m - LIGHT_RIM_CENTER;
  const sg = d < 0 ? LIGHT_RIM_SIGMA_UP : LIGHT_RIM_SIGMA_DOWN;
  return LIGHT_RIM_PEAK * Math.exp(-(d * d) / (2 * sg * sg));
};
const SIDE_RIM_LIGHT =
  "conic-gradient(from 0deg, " +
  Array.from({ length: 73 }, (_, i) => {
    const a = i * 5;
    return `rgba(${LIGHT_RIM_RGB},${lightRimAlpha(a).toFixed(3)}) ${a}deg`;
  }).join(", ") +
  ")";
// Logo (pil) latar terang: garis gelap di tepi kiri & kanan saja.
const LOGO_RIM_LIGHT =
  "linear-gradient(to right, " +
  "rgba(30,30,30,0.5) 0, rgba(30,30,30,0.34) 5px, rgba(30,30,30,0.16) 12px, rgba(30,30,30,0.05) 20px, rgba(30,30,30,0) 30px, " +
  "rgba(30,30,30,0) calc(100% - 30px), rgba(30,30,30,0.05) calc(100% - 20px), rgba(30,30,30,0.16) calc(100% - 12px), rgba(30,30,30,0.34) calc(100% - 5px), rgba(30,30,30,0.5) 100%)";

// ===== Cincin tombol SILANG (menu terbuka): tipis, SOLID, terang di kiri & kanan, redup di atas & bawah =====
// (meniru Cleo; menggantikan border putus-putus yang dulu dipakai)
const CLOSE_RING_WIDTH = 1; // px. Makin kecil = makin tipis (0.75 masih terbaca di layar retina)
// low = alpha di atas & bawah (0 = hilang total), high = alpha di kiri & kanan,
// sigma = lebar sebaran terang di samping (derajat). Makin kecil = makin pendek, makin terkumpul di sisi.
const closeRing = (rgb: string, low: number, high: number, sigma: number) =>
  "conic-gradient(from 0deg, " +
  Array.from({ length: 73 }, (_, i) => {
    const a = i * 5;
    const m = a <= 180 ? a : 360 - a; // cermin kiri-kanan
    const d = Math.abs(m - 90);       // 90 = tepat di samping
    const alpha = low + (high - low) * Math.exp(-(d * d) / (2 * sigma * sigma));
    return `rgba(${rgb},${alpha.toFixed(3)}) ${a}deg`;
  }).join(", ") +
  ")";
const CLOSE_RING_DARK = closeRing("255,255,255", 0, 0.8, 30);  // menu tema gelap: cincin PUTIH tipis
const CLOSE_RING_LIGHT = closeRing("58,29,19", 0, 0.55, 30);    // menu tema terang: cincin GELAP tipis (cokelat tua)

// Bayangan luar saja (tanpa kilau putih di atas & bayangan dalam di bawah bawaan LiquidGlass)
const BURGER_SHADOW_LIGHT = "0 2px 4px rgba(58,29,19,0.08), 0 12px 26px -8px rgba(58,29,19,0.24)";
const BURGER_SHADOW_DARK = "0 2px 4px rgba(0,0,0,0.12), 0 12px 30px -8px rgba(0,0,0,0.35)";

const NAV_DARK = {
  tint: "rgba(12, 14, 22, 0.62)",          // kaca gelap nav
  pill: "rgba(10, 10, 18, 0.35)",          // isi pil highlight (lebih gelap dari nav)
  shadow: "0 12px 30px -8px rgba(0,0,0,0.35)", // hanya bayangan luar, tanpa garis terang
};

const RIM_FADE =
  "linear-gradient(to bottom, " +
  "rgba(0,0,0,0) 8%, " +
  "rgba(0,0,0,0.25) 15%, " +
  "rgba(0,0,0,1) 42%, " +
  "rgba(0,0,0,0.1) 76%, " +
  "rgba(0,0,0,0) 86%)";

// Kartu menu dilubangi dari lapisan blur latar (lihat MenuBlurLayer), jadi di dalam kartu halaman asli tampil
// hampir tajam. Kartu cukup memberi tint abu tipis + blur kecil, sehingga tulisan di belakangnya samar tapi terbaca.
// kind "bar" (tombol bahasa) tidak dilubangi: dia duduk di atas gradasi gelap bawah.
const panelStyle = (m: MenuTheme, kind: "card" | "bar" = "card"): React.CSSProperties => ({
  backgroundColor: kind === "card" ? m.cardTint : m.barTint,
  backgroundImage: "linear-gradient(180deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0) 55%)",
  border: `1px solid ${m.hairline}`,
  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.18), 0 14px 30px -18px rgba(0,0,0,0.22)",
  ...(kind === "card" ? { backdropFilter: CARD_BLUR, WebkitBackdropFilter: CARD_BLUR } : {}),
});

const GLASS_CSS = `
.m-pad { padding-top: calc(max(1.25rem, 4vw, env(safe-area-inset-top)) + 84px); }
@media (min-width: 640px) {
  .m-pad { padding-top: calc(max(1.25rem, 4vw, env(safe-area-inset-top)) + 122px); }
}
`;

const toLabelCase = (str: string) =>
  /[A-Z]/.test(str) && str === str.toUpperCase()
    ? str.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase())
    : str;

type Rgba = [number, number, number, number];
const colorCache = new Map<string, Rgba>();
let colorCtx: CanvasRenderingContext2D | null = null;

// Ubah warna CSS apa pun (rgb, oklch, color(srgb ...), dst.) jadi rgba lewat canvas
function parseCssColor(color: string): Rgba {
  if (!color || color === "transparent" || color === "rgba(0, 0, 0, 0)") return [0, 0, 0, 0];
  const hit = colorCache.get(color);
  if (hit) return hit;
  if (!colorCtx) {
    const c = document.createElement("canvas");
    c.width = c.height = 1;
    colorCtx = c.getContext("2d", { willReadFrequently: true });
  }
  let out: Rgba = [0, 0, 0, 0];
  if (colorCtx) {
    colorCtx.clearRect(0, 0, 1, 1);
    colorCtx.fillStyle = "#000";
    colorCtx.fillStyle = color;
    colorCtx.fillRect(0, 0, 1, 1);
    const d = colorCtx.getImageData(0, 0, 1, 1).data;
    out = [d[0], d[1], d[2], d[3] / 255];
  }
  colorCache.set(color, out);
  return out;
}

const isDarkColor = ([r, g, b]: Rgba) => (0.299 * r + 0.587 * g + 0.114 * b) / 255 < 0.5;

function isDarkAt(x: number, y: number, header: HTMLElement | null): boolean {
  const stack = document.elementsFromPoint(x, y);
  for (const el of stack) {
    if (header && header.contains(el)) continue; // lewati navbar itu sendiri
    if (el === document.documentElement || el === document.body) break;
    const mark = (el as HTMLElement).closest?.("[data-nav-theme]") as HTMLElement | null;
    if (mark) return mark.dataset.navTheme === "dark";
    const c = parseCssColor(getComputedStyle(el).backgroundColor);
    if (c[3] >= 0.4) return isDarkColor(c);
  }
  // Mentok di body/html: cek warna latar halaman
  for (const el of [document.body, document.documentElement]) {
    const c = parseCssColor(getComputedStyle(el).backgroundColor);
    if (c[3] >= 0.4) return isDarkColor(c);
  }
  return false;
}

const SAMPLE_ROWS = [0.1, 0.3, 0.5, 0.7, 0.9]; // titik cek dari atas ke bawah chip

// Pecahan area chip yang berada di atas latar gelap (0..1)
function darkFraction(r: DOMRect, header: HTMLElement | null): number {
  const x = Math.min(window.innerWidth - 1, Math.max(0, r.left + r.width / 2));
  let dark = 0;
  for (const fy of SAMPLE_ROWS) {
    const y = Math.min(window.innerHeight - 1, Math.max(0, r.top + r.height * fy));
    if (isDarkAt(x, y, header)) dark++;
  }
  return dark / SAMPLE_ROWS.length;
}

// Apakah halaman di balik layar sekarang dominan terang? (sampel grid titik di seluruh layar)
function pageIsLight(header: HTMLElement | null): boolean {
  const cols = [0.15, 0.5, 0.85];
  const rows = [0.2, 0.4, 0.6, 0.8];
  let light = 0;
  let n = 0;
  for (const fy of rows) {
    for (const fx of cols) {
      const x = Math.min(window.innerWidth - 1, Math.max(0, window.innerWidth * fx));
      const y = Math.min(window.innerHeight - 1, Math.max(0, window.innerHeight * fy));
      if (!isDarkAt(x, y, header)) light++;
      n++;
    }
  }
  return light / n >= 0.5;
}

// ===== Lapisan blur latar menu mobile, DENGAN LUBANG di tempat kartu =====
// Di Cleo, kartu kaca menampilkan halaman asli yang hampir tajam (tulisannya terbaca samar), sementara latar
// di luar kartu buram berat. Supaya begitu: lapisan blur ini diberi mask yang dilubangi sesuai posisi tiap
// elemen ber-atribut data-glass (diukur tiap frame, jadi ikut animasi). Kartu mengisi lubangnya dengan tint sendiri.
const roundedRectPath = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}` +
  `H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;

function effectiveOpacity(el: HTMLElement | null): number {
  let o = 1;
  while (el && el !== document.body) {
    o *= parseFloat(getComputedStyle(el).opacity || "1");
    el = el.parentElement;
  }
  return o;
}

function MenuBlurLayer({ tint, blur }: { tint: string; blur: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    let last = "";
    const tick = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      let d = `M0 0H${w}V${h}H0Z`;
      document.querySelectorAll<HTMLElement>("[data-glass]").forEach((node) => {
        const r = node.getBoundingClientRect();
        if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > h) return;
        if (effectiveOpacity(node) < 0.6) return; // kartu belum muncul: jangan dilubangi dulu
        const rad = Math.min(parseFloat(getComputedStyle(node).borderTopLeftRadius) || 0, r.width / 2, r.height / 2);
        d += roundedRectPath(+r.left.toFixed(1), +r.top.toFixed(1), +r.width.toFixed(1), +r.height.toFixed(1), +rad.toFixed(1));
      });
      if (d !== last) {
        last = d;
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><path fill-rule="evenodd" d="${d}"/></svg>`;
        const url = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
        el.style.maskImage = url;
        el.style.webkitMaskImage = url;
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <motion.div
      ref={ref}
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease: "linear" }}
      style={{
        background: tint,
        backdropFilter: blur,
        WebkitBackdropFilter: blur,
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
        maskSize: "100% 100%",
        WebkitMaskSize: "100% 100%",
      }}
    />
  );
}

type UnderKey = "logo" | "nav" | "lang" | "burger";
type Under = Record<UnderKey, boolean>; // true = di atas latar gelap
const UNDER_INIT: Under = { logo: false, nav: false, lang: false, burger: false };

export default function Header() {
  const { i18n, t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileView, setMobileView] = useState<string | null>(null);
  const [mobileLangOpen, setMobileLangOpen] = useState(false);
  const [menuLight, setMenuLight] = useState(false); // tema menu mobile ikut warna halaman di baliknya
  const MT = menuLight ? MENU_LIGHT : MENU_DARK;

  const [booted, setBooted] = useState(
    () => !INTRO_FLASH || typeof window === "undefined" || window.innerWidth >= 1024
  );
  useEffect(() => {
    if (booted) return;
    const timer = setTimeout(() => setBooted(true), 650);
    return () => clearTimeout(timer);
  }, [booted]);

  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [hl, setHl] = useState<{ left: number; width: number } | null>(null);
  const navRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  // Ref untuk deteksi latar di bawah tiap bagian navbar
  const headerRef = useRef<HTMLElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const burgerRef = useRef<HTMLDivElement>(null);
  const [under, setUnder] = useState<Under>(UNDER_INIT);
  const underRef = useRef<Under>(UNDER_INIT);

  const reduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);
  const dirAcc = useRef(0);
  const lockRef = useRef(false);
  // true selama scroll halaman dikunci (menu terbuka). Saat itu scrollY terbaca 0, jadi diabaikan.
  const bodyLocked = useRef(false);

  lockRef.current = mobileMenuOpen || mobileLangOpen || langOpen || !!openMenuId;
  // menu (mobile / desktop) terbuka = halaman di belakang dikunci
  const locked = mobileMenuOpen || !!openMenuId;

  useMotionValueEvent(scrollY, "change", (y) => {
    if (bodyLocked.current) return; // dikunci: scrollY palsu (0), abaikan
    setScrolled(y > 24);
    const diff = y - lastY.current;
    lastY.current = y;
    if (diff === 0 || reduceMotion) return;

    // Tepat di paling atas halaman: selalu tampil
    if (y <= 4) {
      dirAcc.current = 0;
      setHidden(false);
      return;
    }
    if (lockRef.current) {
      dirAcc.current = 0;
      return;
    }

    // Akumulasi jarak scroll searah; reset kalau arah berubah.
    // Cukup 1x scroll mouse: sembunyi setelah turun +-8px, muncul lagi setelah naik +-8px.
    // (Transisi yang halus diatur di hideT, bukan lewat ambang scroll.)
    if (Math.sign(diff) !== Math.sign(dirAcc.current)) dirAcc.current = 0;
    dirAcc.current += diff;
    if (dirAcc.current > 8) setHidden(true);
    else if (dirAcc.current < -8) setHidden(false);
  });

  useEffect(() => {
    if (mobileMenuOpen || openMenuId || langOpen || mobileLangOpen) setHidden(false);
  }, [mobileMenuOpen, openMenuId, langOpen, mobileLangOpen]);

  // Selalu mulai dari atas saat pindah halaman (termasuk di iOS Safari)
  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
  }, []);

  useEffect(() => {
    if (location.hash) return; // biarkan link anchor (#...) bekerja
    const html = document.documentElement;
    const prev = html.style.scrollBehavior;
    html.style.scrollBehavior = "auto"; // matikan smooth scroll sementara

    const toTop = () => {
      window.scrollTo(0, 0);
      html.scrollTop = 0;
      document.body.scrollTop = 0;
    };
    toTop();
    const raf = requestAnimationFrame(toTop);
    const timer = setTimeout(() => {
      toTop();
      html.style.scrollBehavior = prev;
    }, 150); // ulang sekali lagi setelah layout iOS selesai

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      html.style.scrollBehavior = prev;
    };
  }, [location.pathname]);

  const currentLang = (i18n.language?.split("-")[0] || "id") as "id" | "en" | "zh";
  const activeMenuList = MULTILINGUAL_MENU_DATA[currentLang] || MULTILINGUAL_MENU_DATA.id;
  const currentLangObj = LANGUAGES.find((l) => l.code === currentLang) || LANGUAGES[0];
  const currentActiveData = activeMenuList.find((m) => m.id === openMenuId);
  const hlTargetId = hoverId;
  const mobileSubData = activeMenuList.find((m) => m.id === mobileView) || null;

  // ---- Deteksi latar di bawah navbar, dijalankan saat scroll / resize / ganti halaman / ganti bahasa
  useLayoutEffect(() => {
    let raf = 0;
    const refs: Record<UnderKey, React.RefObject<HTMLElement | null>> = {
      logo: logoRef,
      nav: navRef,
      lang: langRef,
      burger: burgerRef,
    };

    const measure = () => {
      raf = 0;
      const prev = underRef.current;
      const next: Under = { ...prev };
      let changed = false;
      (Object.keys(refs) as UnderKey[]).forEach((key) => {
        const el = refs[key].current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0 || r.bottom < 0 || r.top > window.innerHeight) return;
        const frac = darkFraction(r, headerRef.current);
        // Sedikit histeresis supaya tidak berkedip tepat di batas section
        const now = prev[key] ? frac >= 0.4 : frac >= 0.6;
        if (now !== prev[key]) {
          next[key] = now;
          changed = true;
        }
      });
      if (changed) {
        underRef.current = next;
        setUnder(next);
      }
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();
    // Ukur ulang setelah gambar / font / layout halaman selesai dimuat
    const timers = [80, 300, 900, 1800].map((ms) => setTimeout(schedule, ms));

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      timers.forEach(clearTimeout);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [location.pathname, currentLang, mobileMenuOpen]);

  // true = latar terang -> kaca terang + teks cokelat tua. false = latar gelap -> kaca gelap + teks putih.
  // Saat menu mobile terbuka, logo & tombol mengikuti tema menu (menuLight).
  // Sebelum "booted" (intro mobile), mulai dari terang lalu menggelap seperti Cleo.
  const logoLight = !booted || (mobileMenuOpen ? menuLight : !under.logo);
  const burgerLight = !booted || (mobileMenuOpen ? menuLight : !under.burger);
  const navLight = !under.nav;
  const langLight = !under.lang;

  const navInk = navLight ? INK_DARK : INK_WHITE;
  const langInk = langLight ? INK_DARK : INK_WHITE;

  const resolveRoute = (href: string, title: string) => {
    const lower = title.toLowerCase();
    if (lower.includes("perusahaan") || lower.includes("company") || lower.includes("公司")) return "/sejarah";
    if (lower.includes("sejarah") || lower.includes("visi")) return "/sejarah";
    if (lower.includes("sambutan")) return "/tentang";
    return href;
  };

  const linksOf = (m: { column1: { title: string; href: string }[]; column2: { title: string; href: string }[] }) =>
    [...m.column1, ...m.column2].filter((s) => s.title);

  const isBlogItem = (m: { label: string }) => /^(blog|博客)$/i.test(m.label.trim());

  const handleSelectLanguage = (langCode: string) => {
    i18n.changeLanguage(langCode);
    setLangOpen(false);
    setMobileLangOpen(false);
  };

  const closeDesktop = () => {
    setOpenMenuId(null);
    setHoverId(null);
  };

  const openMobile = () => {
    setMenuLight(pageIsLight(headerRef.current));
    setMobileMenuOpen(true);
  };

  const closeMobile = () => {
    setMobileMenuOpen(false);
    setMobileLangOpen(false);
    setMobileView(null);
  };

  // Ukur ulang pil highlight saat bahasa berganti (lebar teks menu berubah)
  useEffect(() => {
    const update = () => {
      const el = hlTargetId ? navRefs.current[hlTargetId] : null;
      if (el) setHl({ left: el.offsetLeft, width: el.offsetWidth });
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [hlTargetId, currentLang]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) setLangOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  // ---- Kunci scroll saat menu terbuka, TANPA mengubah posisi halaman ----
  // Dulu: overflow:hidden di html/body. Itu bisa mengganti elemen yang scroll (tergantung CSS global,
  // mis. overflow-x:hidden di body) sehingga posisi loncat ke atas. Sekarang: body dibuat position:fixed
  // dengan top negatif (halaman tampak diam di tempat), lalu posisi dikembalikan persis saat menu ditutup.
  useEffect(() => {
    if (!locked) return;
    const html = document.documentElement;
    const b = document.body;
    const y = window.scrollY;
    bodyLocked.current = true;
    b.style.position = "fixed";
    b.style.top = `-${y}px`;
    b.style.left = "0";
    b.style.right = "0";
    b.style.width = "100%";
    b.style.overflowY = "scroll"; // jaga lebar scrollbar di desktop, jadi layout tidak bergeser
    return () => {
      b.style.position = "";
      b.style.top = "";
      b.style.left = "";
      b.style.right = "";
      b.style.width = "";
      b.style.overflowY = "";
      const prev = html.style.scrollBehavior;
      html.style.scrollBehavior = "auto"; // kembalikan posisi seketika, bukan smooth
      window.scrollTo(0, y);
      html.style.scrollBehavior = prev;
      lastY.current = y;
      dirAcc.current = 0;
      bodyLocked.current = false;
    };
  }, [locked]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeMobile();
        closeDesktop();
        setLangOpen(false); // dropdown bahasa desktop juga ikut tertutup
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // Transisi sembunyi/tampil menu & bahasa: durasi panjang + delay bertahap (tidak instan).
  // Meniru Cleo: setelah scroll berhenti sebentar (hideDelay), menu naik cepat dengan ease-in.
  // Muncul lagi lebih halus (ease-out).
  // hideDur = durasi hilang, showDur = durasi muncul (detik)
  const hideT = (hideDelay: number, showDelay = 0, hideDur = 0.3, showDur = 0.55) =>
    hidden
      ? { duration: hideDur, ease: [0.4, 0, 1, 1] as const, delay: hideDelay }
      : { duration: showDur, ease: EASE, delay: showDelay };

  // Transisi dan jarak yang sama untuk menu tengah & tombol bahasa/hamburger,
  // supaya naik-turunnya serempak.
  const syncT = hideT(0.15, 0, 0.5, 0.85);
  const HIDE_Y = -120; // px

  const intro = (delay: number) => ({
    initial: { opacity: 0, y: -10 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, ease: EASE, delay },
  });

  return (
    <>
      <style>{GLASS_CSS}</style>

      {/* ===== OVERLAY MOBILE ===== */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            key="mobile-overlay"
            onClick={closeMobile}
            className="hdr-reset lg:hidden fixed inset-0 z-40 select-none font-sans"
            style={{ "--menu-ink": MT.ink } as React.CSSProperties}
          >
            {/* Root sengaja TANPA opacity / backdrop-filter: elemen seperti itu jadi "backdrop root" dan membuat
                blur kartu tidak bisa melihat halaman. Fade ditangani masing-masing lapisan di bawah. */}
            <MenuBlurLayer tint={MT.overlay} blur={OVERLAY_BLUR} />
            <motion.div
              className="relative h-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3, ease: "linear" }}
            >
            {/* stopPropagation: klik di dalam menu TIDAK boleh naik ke overlay (kalau naik, menu ikut tertutup).
                Tap di area kosong container tetap menutup menu lewat pengecekan target. */}
            <div
              className="m-pad mx-auto h-full w-full max-w-[724px] flex flex-col px-3 pb-[max(1.625rem,env(safe-area-inset-bottom))]"
              onClick={(e) => {
                e.stopPropagation();
                if (e.target === e.currentTarget) closeMobile();
              }}
            >
              {/* Padding 6px + margin negatif 6px: memberi ruang untuk garis putih di LUAR card
                  tanpa menggeser posisi card (kalau tidak, garis itu terpotong oleh overflow). */}
              <div
                className="flex-1 overflow-y-auto mb-[10px] pb-[6px] -mx-[6px] px-[6px] -mt-[6px] pt-[6px] custom-scrollbar"
                onClick={(e) => {
                  if (e.target === e.currentTarget) closeMobile();
                }}
              >
                <AnimatePresence mode="wait" initial={false}>
                  {!mobileSubData ? (
                    <motion.div
                      key="list"
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -12 }}
                      transition={{ duration: 0.22, ease: EASE }}
                      className="relative"
                    >
                      {/* Garis putih luar (meniru Cleo): 1px, jarak ~3px dari card,
                          terang di sisi kiri-kanan sekitar 42% tinggi, memudar ke atas & bawah */}
                      <div
                        aria-hidden="true"
                        className="absolute pointer-events-none"
                        style={{
                          inset: -4,
                          borderRadius: 36,
                          WebkitMaskImage: RIM_FADE,
                          maskImage: RIM_FADE,
                        }}
                      >
                        <span
                          className="absolute inset-0 rounded-[inherit]"
                          style={{
                            padding: 1,
                            background: "rgba(255,255,255,0.9)",
                            WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
                            WebkitMaskComposite: "xor",
                            maskComposite: "exclude",
                          }}
                        />
                      </div>

                      {/* Card kaca: border tipis + isi transparan */}
                      <div data-glass="true" className="relative rounded-[32px] overflow-hidden" style={panelStyle(MT)}>
                        {activeMenuList.map((item, i) => (
                          <React.Fragment key={item.id}>
                            {i > 0 && (
                              <div aria-hidden="true" className="mx-[10px] h-px" style={{ background: MT.divider }} />
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                if (isBlogItem(item)) {
                                  closeMobile();
                                  navigate("/blog");
                                  return;
                                }
                                setMobileView(item.id);
                              }}
                              className="group w-full min-h-[76px] px-7 flex items-center justify-between text-left text-[17px] text-[color:var(--menu-ink)] cursor-pointer active:bg-white/10 transition-colors"
                            >
                              <span>{toLabelCase(item.label)}</span>
                              {/* Menu langsung ke halaman (Blog) = panah ">", menu berisi submenu = "+" */}
                              {isBlogItem(item) ? <DotArrow size={22} isLight={menuLight} /> : <DotPlus isLight={menuLight} />}
                            </button>
                          </React.Fragment>
                        ))}
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key={`sub-${mobileSubData.id}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2, ease: EASE }}
                    >
                      <motion.button
                        type="button"
                        initial={{ opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, ease: "linear" }}
                        onClick={() => setMobileView(null)}
                        className="group cursor-pointer"
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 12,
                          height: 48,
                          margin: "0 0 10px",
                          padding: "0 4px",
                          background: "none",
                          border: 0,
                          boxShadow: "none",
                          borderRadius: 0,
                          color: MT.ink,
                          fontSize: 17,
                          fontWeight: 400,
                          textTransform: "none",
                        }}
                      >
                        <span style={{ display: "flex", transform: "rotate(180deg)" }}>
                          <DotArrow size={30} isLight={menuLight} />
                        </span>
                        <span>{toLabelCase(mobileSubData.label)}</span>
                      </motion.button>
                      <SubMenuTiles links={linksOf(mobileSubData)} resolveRoute={resolveRoute} onNavigate={closeMobile} light={menuLight} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Selector Bahasa Mobile */}
              <div className={`mt-auto shrink-0 relative transition-opacity duration-300 ${mobileSubData ? "opacity-0 pointer-events-none" : "opacity-100"}`}>
                <AnimatePresence>
                  {mobileLangOpen && (
                    <motion.ul
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.98 }}
                      transition={{ duration: 0.2, ease: EASE }}
                      className="absolute bottom-full mb-3 inset-x-0 rounded-3xl p-2"
                      style={{
                        backgroundColor: MT.listTint,
                        border: `1px solid ${MT.hairline}`,
                        boxShadow: "0 14px 30px -18px rgba(0,0,0,0.3)",
                        backdropFilter: "blur(18px)",
                        WebkitBackdropFilter: "blur(18px)",
                      }}
                    >
                      {LANGUAGES.map((l) => (
                        <li key={l.code}>
                          <button
                            type="button"
                            onClick={() => handleSelectLanguage(l.code)}
                            className={`w-full flex items-center gap-3 rounded-2xl px-4 py-3 text-[15px] text-left text-[color:var(--menu-ink)] cursor-pointer transition-colors ${
                              l.code === currentLang ? "bg-white/15" : "hover:bg-white/10"
                            }`}
                          >
                            {l.flag}
                            <span>{l.dropdownLabel}</span>
                          </button>
                        </li>
                      ))}
                    </motion.ul>
                  )}
                </AnimatePresence>

                {/* Tombol bahasa: material yang sama dengan card (tint, border tipis) + garis putih luar */}
                <div className="relative active:scale-[0.98] transition-transform">
                  <div
                    aria-hidden="true"
                    className="absolute pointer-events-none"
                    style={{
                      inset: -4,
                      borderRadius: 9999,
                      WebkitMaskImage: RIM_FADE,
                      maskImage: RIM_FADE,
                    }}
                  >
                    <span
                      className="absolute inset-0 rounded-[inherit]"
                      style={{
                        padding: 1,
                        background: "rgba(255,255,255,0.9)",
                        WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
                        WebkitMaskComposite: "xor",
                        maskComposite: "exclude",
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileLangOpen((v) => !v)}
                    className="relative w-full h-[54px] sm:h-[59px] rounded-full flex items-center justify-center gap-3 text-[16px] text-[color:var(--menu-ink)] cursor-pointer"
                    style={panelStyle(MT, "bar")}
                  >
                    {currentLangObj.flag}
                    <span>{toLabelCase(currentLangObj.activeLabel)}</span>
                    <ChevronDown className="w-4 h-4 transition-transform duration-300" style={{ transform: mobileLangOpen ? "rotate(180deg)" : "none" }} />
                  </button>
                </div>
              </div>
            </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== OVERLAY DESKTOP ===== */}
      {/* Perbaikan: exit memakai ease-in-out 0.45s (bukan expo-out 0.25s yang terasa instan),
          dan scale dihapus dari container fixed supaya latar ikut memudar rata. */}
      <AnimatePresence>
        {currentActiveData && (
          <motion.div
            key="desktop-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.35, ease: EASE } }}
            exit={{ opacity: 0, transition: { duration: 0.45, ease: EXIT_EASE } }}
            onClick={closeDesktop}
            aria-hidden="true"
            className="hidden lg:block fixed inset-0 z-40 bg-black/35 backdrop-blur-xl backdrop-saturate-150"
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {currentActiveData && (
          <motion.div
            key="desktop-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.35, ease: EASE } }}
            exit={{ opacity: 0, transition: { duration: 0.45, ease: EXIT_EASE } }}
            className="hdr-reset hidden lg:flex fixed inset-0 z-[45] items-center justify-center pt-16 pb-8 pointer-events-none select-none font-sans"
          >
            <div className="pointer-events-auto">
              <DesktopTiles key={currentActiveData.id} links={linksOf(currentActiveData)} resolveRoute={resolveRoute} onNavigate={closeDesktop} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== MAIN HEADER ===== */}
      {/* Desktop: jarak dari tepi atas layar = 40px (px langsung, bukan dikali --u, supaya hasilnya pasti).
          Ubah angka di lg:!top-[40px] kalau mau lebih naik/turun. */}
      <motion.header
        ref={headerRef}
        className="hdr-reset pointer-events-none fixed lg:!top-[40px] inset-x-0 z-50 px-4 sm:px-6 lg:!px-[calc(var(--u)*40)] select-none font-sans"
        style={{ top: `calc(${MOBILE_TOP})`, "--u": "clamp(0.75px, 0.0521vw, 1.15px)" } as React.CSSProperties}
        onClick={(e) => { if (e.target === e.currentTarget) setOpenMenuId(null); }}
      >
        <div className="mx-auto flex items-center justify-between relative w-full max-w-[700px] lg:max-w-none">

          {/* LOGO */}
          <motion.div ref={logoRef} {...intro(0)} className="justify-self-start">
            <LiquidGlass
              isLight={logoLight}
              tint={mobileMenuOpen ? MT.chipTint : undefined}
              hoverTint={mobileMenuOpen ? MT.chipHover : undefined}
              rim={logoLight ? LOGO_RIM_LIGHT : LOGO_RIM}
              rimWidth={1}
              sheen={false}
              style={{
                boxShadow: logoLight ? BURGER_SHADOW_LIGHT : BURGER_SHADOW_DARK,
                ...(mobileMenuOpen ? { border: `1px solid ${MT.hairline}` } : {}),
              }}
              dense={scrolled}
              onClick={() => {
                closeMobile();
                closeDesktop();
                if (location.pathname === "/") {
                  // tunggu sampai kunci scroll dilepas (frame berikutnya), baru gulir ke atas
                  requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "smooth" }));
                } else {
                  goHomeWithLoader();
                }
              }}
              className="pointer-events-auto h-[42px] sm:h-[46px] lg:h-[calc(var(--u)*56)] pl-3 pr-4 lg:pl-[calc(var(--u)*16)] lg:pr-[calc(var(--u)*20)] rounded-[21px] rounded-bl-[6px] lg:[border-radius:calc(var(--u)*28)_calc(var(--u)*28)_calc(var(--u)*28)_3px] flex items-center gap-2 lg:gap-[calc(var(--u)*10)] cursor-pointer hover:scale-[1.02] active:scale-95 transition-transform"
            >
              <img
                src="/logo.png"
                alt={t("header.logoAlt")}
                className={`w-[26px] h-[26px] lg:w-[calc(var(--u)*34)] lg:h-[calc(var(--u)*34)] object-contain flex-shrink-0 transition-[filter] duration-300 ${logoLight ? "" : "brightness-0 invert"}`}
              />
              <span className={`flex flex-col leading-none ${INK_FADE} ${logoLight ? INK_DARK : INK_WHITE}`} style={{ fontFamily: "'Cinzel', serif" }}>
                <span className="text-[14px] lg:text-[length:calc(var(--u)*20)] font-black tracking-[0.08em]">CREATIVA</span>
                <span className={`hidden lg:block lg:-mt-[calc(var(--u)*3)] lg:text-[length:calc(var(--u)*8)] tracking-[0.28em] text-center lg:pl-[0.28em] ${logoLight ? "text-[#3a1d13]/70" : "text-white/70"}`}>LABORATORIUM</span>
              </span>
            </LiquidGlass>
          </motion.div>

          {/* MENU DESKTOP */}
          {activeMenuList.length > 0 ? (
            <motion.div {...intro(0.08)} className="hidden lg:block absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
              <motion.div
                ref={navRef}
                animate={{ y: hidden ? HIDE_Y : 0, opacity: hidden ? 0 : 1 }}
                transition={syncT}
                style={{ pointerEvents: hidden ? "none" : "auto" }}
              >
                <LiquidGlass
                  as="nav"
                  isLight={navLight}
                  dense={scrolled}
                  tint={navLight ? undefined : NAV_DARK.tint}
                  hoverTint={navLight ? undefined : NAV_DARK.tint}
                  rim={navLight ? undefined : RIM_CAPS}
                  sheen={navLight}
                  className="rounded-full flex items-center"
                  style={{
                    padding: `${U}8)`,
                    ...(navLight ? {} : { boxShadow: NAV_DARK.shadow }),
                  }}
                  onMouseLeave={() => setHoverId(null)}
                >
                  <span
                    aria-hidden="true"
                    className="absolute rounded-full pointer-events-none"
                    style={{
                      top: `${U}8)`, bottom: `${U}8)`, left: hl?.left ?? 0, width: hl?.width ?? 0,
                      opacity: hlTargetId && hl ? 1 : 0,
                      backgroundColor: navLight ? "rgba(58, 29, 19, 0.07)" : NAV_DARK.pill,
                      boxShadow: navLight ? "inset 0 1.5px 0 rgba(255,255,255,0.95), inset 0 -2px 3px -1px rgba(58,29,19,0.2), 0 1px 2px rgba(58,29,19,0.06)" : "none",
                      transition: `left 450ms ${EASE_CSS}, width 450ms ${EASE_CSS}, opacity 250ms ease, background-color 300ms ease`,
                    }}
                  >
                    <span
                      className="absolute inset-0 rounded-[inherit]"
                      style={{
                        padding: 1,
                        background: navLight ? "linear-gradient(180deg, rgba(255,255,255,0.95), rgba(255,255,255,0) 45%, rgba(58,29,19,0) 55%, rgba(58,29,19,0.3))" : RIM_PILL,
                        WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)", WebkitMaskComposite: "xor", maskComposite: "exclude",
                      }}
                    />
                  </span>
                  {activeMenuList.map((item, idx) => (
                    <button
                      key={item.id}
                      ref={(el) => { navRefs.current[item.id] = el; }}
                      type="button"
                      aria-haspopup="true"
                      aria-expanded={openMenuId === item.id}
                      onMouseEnter={() => setHoverId(item.id)}
                      onFocus={() => setHoverId(item.id)}
                      onBlur={() => setHoverId(null)}
                      onClick={() => {
                        if (isBlogItem(item)) {
                          closeDesktop();
                          navigate("/blog");
                          return;
                        }
                        setOpenMenuId((cur) => (cur === item.id ? null : item.id));
                      }}
                      className={`relative z-10 rounded-full flex items-center font-medium whitespace-nowrap cursor-pointer ${INK_FADE} ${navInk}`}
                      style={{ height: `${U}48)`, padding: `0 ${U}42)`, fontSize: `${U}16)` }}
                    >
                      <motion.span initial={{ opacity: 0, filter: "blur(6px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} transition={{ duration: 0.6, ease: EASE, delay: 0.3 + idx * 0.08 }}>
                        {toLabelCase(item.label)}
                      </motion.span>
                    </button>
                  ))}
                </LiquidGlass>
              </motion.div>
            </motion.div>
          ) : (
            <div className="hidden lg:block" />
          )}

          {/* KANAN */}
          <motion.div {...intro(0.16)} className="justify-self-end flex items-center">
            <motion.div
              className="flex items-center"
              animate={{
                y: hidden && HIDE_RIGHT_ON_SCROLL ? HIDE_Y : 0,
                opacity: hidden && HIDE_RIGHT_ON_SCROLL ? 0 : 1,
              }}
              transition={syncT}
              style={{ pointerEvents: hidden && HIDE_RIGHT_ON_SCROLL ? "none" : "auto" }}
            >
              {/* Bahasa Desktop */}
              <div className="hidden lg:block relative" ref={langRef}>
                <LiquidGlass
                  as="button"
                  type="button"
                  isLight={langLight}
                  dense={scrolled}
                  onClick={() => setLangOpen((v) => !v)}
                  aria-haspopup="listbox"
                  aria-expanded={langOpen}
                  className={`rounded-full flex items-center cursor-pointer font-medium ${INK_FADE} ${langInk}`}
                  style={{ height: `${U}56)`, padding: `0 ${U}30)`, gap: `${U}10)`, fontSize: `${U}16)` }}
                >
                  {currentLangObj.flag}
                  <span>{toLabelCase(currentLangObj.activeLabel)}</span>
                  <ChevronDown className="w-3.5 h-3.5 transition-transform duration-300" style={{ transform: langOpen ? "rotate(180deg)" : "none" }} />
                </LiquidGlass>

                <AnimatePresence>
                  {langOpen && (
                    <motion.ul
                      initial={{ opacity: 0, y: -6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.98 }}
                      transition={{ duration: 0.2, ease: EASE }}
                      style={{ transformOrigin: "top right" }}
                      role="listbox"
                      className={`${glassPanel} absolute right-0 top-full mt-2 w-56 rounded-2xl p-1.5 text-white z-50`}
                    >
                      {LANGUAGES.map((l) => (
                        <li key={l.code}>
                          <button
                            type="button"
                            role="option"
                            aria-selected={l.code === currentLang}
                            onClick={() => handleSelectLanguage(l.code)}
                            className={`w-full flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium text-left transition-colors duration-200 cursor-pointer ${l.code === currentLang ? "bg-white/20" : "hover:bg-white/10"}`}
                          >
                            {l.flag}
                            <span>{l.dropdownLabel}</span>
                          </button>
                        </li>
                      ))}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </div>

              {/* Toggle Hamburger Mobile */}
              <div ref={burgerRef} className="lg:hidden">
                <LiquidGlass
                  as="button"
                  type="button"
                  isLight={burgerLight}
                  tint={mobileMenuOpen ? MT.chipTint : undefined}
                  hoverTint={mobileMenuOpen ? MT.chipHover : undefined}
                  // Menu terbuka = cincin SOLID tipis ala Cleo (bukan putus-putus). Tertutup = rim samping biasa.
                  rim={mobileMenuOpen ? (menuLight ? CLOSE_RING_LIGHT : CLOSE_RING_DARK) : burgerLight ? SIDE_RIM_LIGHT : SIDE_RIM}
                  rimWidth={mobileMenuOpen ? CLOSE_RING_WIDTH : burgerLight ? LIGHT_RIM_WIDTH : 1}
                  sheen={false}
                  style={{
                    boxShadow: burgerLight ? BURGER_SHADOW_LIGHT : BURGER_SHADOW_DARK,
                  }}
                  dense={scrolled}
                  onClick={() => (mobileMenuOpen ? closeMobile() : openMobile())}
                  aria-label={mobileMenuOpen ? t("header.closeMenu") : t("header.openMenu")}
                  aria-expanded={mobileMenuOpen}
                  className="group lg:hidden w-[44px] h-[44px] sm:w-[64px] sm:h-[64px] rounded-full flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
                >
                  <DotIcon open={mobileMenuOpen} isLight={burgerLight} />
                </LiquidGlass>
              </div>
            </motion.div>
          </motion.div>

        </div>
      </motion.header>
    </>
  );
}