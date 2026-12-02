import React from "react";
import { useTranslation } from "react-i18next";

// Warna latar footer (gradasi gelap, kiri lebih terang).
const FOOTER_BG =
  "linear-gradient(to right, #2E2F33 0%, #242528 45%, #1A1B1D 100%)";

// Warna section tepat di atas footer. 
const PAGE_BG = "#ffffff";

export default function Footer() {
  const { i18n } = useTranslation();
  const code = i18n.language?.split("-")[0];
  const lang = code === "en" || code === "zh" ? code : "id";

  // Kamus terjemahan untuk footer
  const footerText = {
    id: {
      privacy: "Kebijakan Privasi",
      terms: "",
    },
    en: {
      privacy: "Privacy Policy",
      terms: "",
    },
    zh: {
      privacy: "隐私政策",
      terms: "",
    },
  };

  const t = footerText[lang];

  return (
    <footer
      className="relative overflow-hidden font-sans text-neutral-400 selection:bg-neutral-900 selection:text-white"
      style={{ background: FOOTER_BG }}
    >
      {/* Gelombang berlapis di bagian atas */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="absolute top-0 left-0 w-full h-16 sm:h-24"
      >
        <path
          d="M0,0 H1440 V80 C1180,10 900,120 620,85 C380,55 160,20 0,70 Z"
          fill={PAGE_BG}
          fillOpacity="0.14"
        />
        <path
          d="M0,0 H1440 V55 C1200,100 920,15 640,45 C400,70 180,95 0,45 Z"
          fill={PAGE_BG}
          fillOpacity="0.3"
        />
        <path
          d="M0,0 H1440 V25 C1220,75 940,5 660,25 C420,40 190,60 0,15 Z"
          fill={PAGE_BG}
        />
      </svg>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-32 pb-8">
        
        {/* TAUTAN KE HALAMAN HUKUM DENGAN BAHASA DINAMIS */}
        <div className="flex flex-wrap justify-center gap-6 mb-6 text-[14px]">
          <a 
            href="/privacy-policy" 
            target="_blank" 
            rel="noopener noreferrer"
            onClick={(e) => {
              e.preventDefault();
              window.open("/privacy-policy", "_blank");
            }}
            className="hover:text-white transition-colors duration-200 text-neutral-400 no-underline cursor-pointer"
          >
            {t.privacy}
          </a>
          
          <a 
            href="/terms-of-service" 
            target="_blank" 
            rel="noopener noreferrer"
            onClick={(e) => {
              e.preventDefault();
              window.open("/terms-of-service", "_blank");
            }}
            className="hover:text-white transition-colors duration-200 text-neutral-400 no-underline cursor-pointer"
          >
            {t.terms}
          </a>
        </div>

    {/* TEKS COPYRIGHT */}
<p className="text-center text-[13px] text-neutral-400">
  © 2025 - 2026 Creativa Laboratorium. All rights reserved. Part of{" "}
  <a
    href="https://castleholding.vercel.app/"
    target="_blank"
    rel="noopener noreferrer"
    className="no-underline text-inherit hover:text-inherit"
  >
    Castle Holding
  </a>
  .
</p>


      </div>
    </footer>
  );
}