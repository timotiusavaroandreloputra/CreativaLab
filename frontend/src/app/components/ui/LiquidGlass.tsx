import React, { useState } from "react";

// ===== PENYETEL KACA =====
// Makin kecil blur & alpha tint = makin tembus (tulisan di belakang makin kelihatan, seperti Cleo).
const TUNE = {
  lightBlur: 5,          // px. Blur isi kaca di latar terang (Cleo ~4-6). 0 = bening total
  darkBlur: 16,          // px. Blur isi kaca di latar gelap / foto
  lightTint: 0.14,       // alpha putih kaca terang (normal)
  lightTintDense: 0.26,  // alpha saat halaman sudah di-scroll (dense)
  lightHover: 0.30,      // alpha saat hover
  lightHoverDense: 0.42,
  lightSheen: 0.35,      // kilap putih di bagian atas kaca terang (0 = tanpa kilap)
};

export type LiquidGlassProps = {
  as?: React.ElementType;
  isLight?: boolean;
  dense?: boolean;
  tint?: string;
  hoverTint?: string;
  rim?: string;       // gradien garis tepi (override bawaan)
  rimWidth?: number;  // tebal garis tepi (px)
  sheen?: boolean;    // kilap putih di bagian atas (default menyala)
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
  [key: string]: any;
};

export default function LiquidGlass({
  as: Tag = "div",
  isLight = false,
  dense = false,
  tint,
  hoverTint,
  rim: rimProp,
  rimWidth = 1,
  sheen = true,
  className = "",
  style,
  children,
  onPointerEnter,
  onPointerLeave,
  onPointerDown,
  onPointerUp,
  onPointerCancel,
  ...rest
}: LiquidGlassProps) {
  const [isHovered, setIsHovered] = useState(false);

  const defaultTint = isLight
    ? dense ? `rgba(246, 244, 242, ${TUNE.lightTintDense})` : `rgba(246, 244, 242, ${TUNE.lightTint})`
    : dense ? "rgba(24, 22, 22, 0.42)" : "rgba(255, 255, 255, 0.07)";
  const defaultHover = isLight
    ? dense ? `rgba(246, 244, 242, ${TUNE.lightHoverDense})` : `rgba(246, 244, 242, ${TUNE.lightHover})`
    : dense ? "rgba(40, 37, 37, 0.55)" : "rgba(255, 255, 255, 0.14)";

  const activeBg = isHovered ? (hoverTint || defaultHover) : (tint || defaultTint);

  const boxShadow = isLight
    ? [
        "inset 0 1.5px 0 0 rgba(255, 255, 255, 1)",
        "inset 0 0 0 1px rgba(255, 255, 255, 0.35)",
        "inset 0 -2px 3px -1px rgba(58, 29, 19, 0.24)",
        "0 2px 4px rgba(58, 29, 19, 0.08)",
        "0 12px 26px -8px rgba(58, 29, 19, 0.24)",
      ].join(", ")
    : [
        "inset 0 1.5px 0 0 rgba(255, 255, 255, 0.75)",
        "inset 0 0 0 1px rgba(255, 255, 255, 0.12)",
        "inset 0 -2px 3px -1px rgba(0, 0, 0, 0.4)",
        "0 2px 4px rgba(0, 0, 0, 0.12)",
        "0 12px 30px -8px rgba(0, 0, 0, 0.35)",
      ].join(", ");

  const rim =
    rimProp ??
    (isLight
      ? "linear-gradient(180deg, rgba(255,255,255,1) 0%, rgba(255,255,255,0.15) 40%, rgba(58,29,19,0.04) 60%, rgba(58,29,19,0.3) 100%)"
      : "linear-gradient(180deg, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0.08) 40%, rgba(255,255,255,0.02) 60%, rgba(0,0,0,0.45) 100%)");

  // Elemen yang bisa diklik (link / tombol / punya onClick) otomatis berkursor telunjuk
  const clickable = !!(rest.href || rest.to || rest.onClick || Tag === "button");

  return (
    <Tag
      className={`relative isolate overflow-hidden transition-[background-color,box-shadow,transform,filter,opacity] duration-300 ${
        clickable ? "cursor-pointer" : ""
      } ${className}`}
      // Hover lewat pointer event: mouse = hover biasa, sentuh = tint hover selama jari menekan.
      // Tidak bentrok dengan onMouseEnter/Leave dari pemanggil dan tidak nyangkut di HP.
      onPointerEnter={(e: React.PointerEvent) => {
        if (e.pointerType === "mouse") setIsHovered(true);
        onPointerEnter?.(e);
      }}
      onPointerLeave={(e: React.PointerEvent) => {
        setIsHovered(false);
        onPointerLeave?.(e);
      }}
      onPointerDown={(e: React.PointerEvent) => {
        if (e.pointerType !== "mouse") setIsHovered(true);
        onPointerDown?.(e);
      }}
      onPointerUp={(e: React.PointerEvent) => {
        if (e.pointerType !== "mouse") setIsHovered(false);
        onPointerUp?.(e);
      }}
      onPointerCancel={(e: React.PointerEvent) => {
        setIsHovered(false);
        onPointerCancel?.(e);
      }}
      style={{
        backgroundColor: activeBg,
        boxShadow,
        backdropFilter: `blur(${isLight ? TUNE.lightBlur : TUNE.darkBlur}px) saturate(1.5)`,
        WebkitBackdropFilter: `blur(${isLight ? TUNE.lightBlur : TUNE.darkBlur}px) saturate(1.5)`,
        ...style,
      }}
      {...rest}
    >
      {sheen && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
          style={{
            background: isLight
              ? `linear-gradient(180deg, rgba(255,255,255,${TUNE.lightSheen}) 0%, rgba(255,255,255,${TUNE.lightSheen * 0.28}) 38%, rgba(255,255,255,0) 60%)`
              : "linear-gradient(180deg, rgba(255,255,255,0.32) 0%, rgba(255,255,255,0.08) 38%, rgba(255,255,255,0) 60%)",
          }}
        />
      )}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit]"
        style={{
          padding: rimWidth,
          background: rim,
          WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
        }}
      />
      {children}
    </Tag>
  );
}