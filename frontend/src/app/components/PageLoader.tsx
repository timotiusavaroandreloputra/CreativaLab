import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";

// ===== Pengaturan (ubah di sini) =====
const LOADER_BG =
  "radial-gradient(ellipse at 50% 50%, #1c1f24 0%, #2b2f35 55%, #3e434a 100%)";
const FADE_IN_MS = 280;   // overlay menutup halaman lama
const HOLD_MS = 2300;     // lama loader tampil setelah pindah ke home
const FADE_OUT_MS = 500;  // overlay membuka halaman home
const SPIN_S = 1.85;      // satu putaran garis putih (detik)

const EVENT = "creativa:go-home";

// Panggil fungsi ini dari mana saja untuk balik ke home dengan efek loading.
export function goHomeWithLoader() {
  window.dispatchEvent(new Event(EVENT));
}

// Outline pil: kanan setengah lingkaran, kiri atas membulat, kiri bawah siku.
// Digambar searah jarum jam dari tengah sisi atas.
const SHAPE = "M 24 4 H 118 A 38 38 0 0 1 118 80 H 4 V 24 A 20 20 0 0 1 24 4 Z";

const CSS = `
@keyframes plIn  { from { opacity: 0 } to { opacity: 1 } }
@keyframes plOut { from { opacity: 1 } to { opacity: 0 } }
@keyframes plShapeIn { from { opacity: 0 } to { opacity: 1 } }
@keyframes plRun {
  from { stroke-dashoffset: -24; }
  to   { stroke-dashoffset: -124; }
}
.pl-run { stroke-dasharray: 25 75; animation: plRun ${SPIN_S}s linear infinite; }
`;

export default function PageLoader() {
  const navigate = useNavigate();
  const navRef = useRef(navigate);
  navRef.current = navigate; // supaya timer tidak terhapus kalau navigate berganti

  const [phase, setPhase] = useState<"idle" | "in" | "hold" | "out">("idle");
  const busy = useRef(false);

  useEffect(() => {
    const start = () => {
      if (busy.current) return;

      // Pengguna yang mematikan animasi: langsung pindah tanpa loader
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        navRef.current("/");
        return;
      }

      busy.current = true;
      setPhase("in");

      setTimeout(() => {
        navRef.current("/");
        window.scrollTo(0, 0);
        setPhase("hold");
      }, FADE_IN_MS);

      setTimeout(() => setPhase("out"), FADE_IN_MS + HOLD_MS);

      setTimeout(() => {
        setPhase("idle");
        busy.current = false;
      }, FADE_IN_MS + HOLD_MS + FADE_OUT_MS);
    };

    window.addEventListener(EVENT, start);
    return () => window.removeEventListener(EVENT, start);
  }, []);

  if (phase === "idle") return null;

  const leaving = phase === "out";

  return (
    <div
      role="status"
      aria-label="Loading"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: LOADER_BG,
        animation: leaving
          ? `plOut ${FADE_OUT_MS}ms ease-in both`
          : `plIn ${FADE_IN_MS}ms ease-out both`,
      }}
    >
      <style>{CSS}</style>
      <svg
        viewBox="0 0 160 84"
        style={{
          width: "clamp(120px, 8vw, 156px)",
          height: "auto",
          overflow: "visible",
          opacity: leaving ? 0 : 1,
          transition: "opacity 250ms ease",
          animation: leaving ? undefined : "plShapeIn 300ms ease-out 150ms both",
        }}
      >
        {/* garis dasar redup */}
        <path
          d={SHAPE}
          pathLength={100}
          fill="none"
          stroke="rgba(255,255,255,0.3)"
          strokeWidth={2.5}
        />
        {/* ruas putih yang berputar */}
        <path
          className="pl-run"
          d={SHAPE}
          pathLength={100}
          fill="none"
          stroke="#ffffff"
          strokeWidth={2.5}
        />
      </svg>
    </div>
  );
}