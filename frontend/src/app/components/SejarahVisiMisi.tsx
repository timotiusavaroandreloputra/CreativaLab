import React from "react";
import { useTranslation } from "react-i18next";
import WaveTimeline from "./Wavetimeline";

// Margin kiri/kanan full-bleed (sama dengan WaveTimeline), bukan container tengah
const SIDE = "clamp(1.5rem, 5vw, 6rem)";

// Gambar misi (teksnya ada di i18n.ts: sejarah.m1 ... sejarah.m4)
const MISSIONS = [
  { n: 1, img: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1400&q=80" },
  { n: 2, img: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1400&q=80" },
  { n: 3, img: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1400&q=80" },
  { n: 4, img: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1400&q=80" },
];

export default function SejarahVisiMisi() {
  const { t } = useTranslation();

  return (
    <div className="w-full font-sans bg-gradient-to-b from-[#f6f6f6] to-[#e6e6e6] text-[#1d1d1d] pb-28 md:pb-44">

      {/* 1. PERNYATAAN: judul besar + satu paragraf */}
      <section className="pt-24 md:pt-40 pb-20 md:pb-32" style={{ paddingInline: SIDE }}>
        <h2
          className="text-5xl md:text-7xl leading-[1.1] tracking-tight max-w-[1200px]"
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          {t("sejarah.historyTitle")}
        </h2>
        <p className="mt-10 max-w-[760px] text-[18px] md:text-[22px] font-light leading-[1.7] text-[#555]">
          {t("sejarah.root.p1")}
        </p>
      </section>

      {/* 2. TIMELINE: garis titik-titik bergelombang, bisa di-drag */}
      <WaveTimeline />

      {/* 3. VISI (kiri, nempel saat scroll) + MISI (kanan, kartu foto besar) */}
      <section style={{ paddingInline: SIDE }}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-24">

          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-32">
              <h3 className="text-4xl md:text-6xl font-light tracking-tight leading-[1.1]">{t("sejarah.visionTitle")}</h3>
              <p className="mt-8 max-w-[560px] text-2xl md:text-3xl font-light leading-[1.45] text-[#555]">
                {t("sejarah.visionText")}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <h3 className="text-4xl md:text-6xl font-light tracking-tight leading-[1.1] mb-14 md:mb-20">
              {t("sejarah.missionTitle")}
            </h3>
            <div className="flex flex-col gap-20 md:gap-28">
              {MISSIONS.map((m) => (
                <figure key={m.n}>
                  <img
                    src={m.img}
                    alt={t("sejarah.missionAlt", { n: m.n })}
                    loading="lazy"
                    className="w-full aspect-[3/2] object-cover rounded-[2.5rem] grayscale-[35%]"
                  />
                  <figcaption className="mt-6 max-w-[640px] text-[17px] md:text-[20px] leading-[1.6] text-[#555]">
                    {t(`sejarah.m${m.n}`)}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* 4. CORE VALUES: di tengah, penutup halaman */}
      <section className="mt-32 md:mt-52 text-center" style={{ paddingInline: SIDE }}>
        <h3 className="text-4xl md:text-6xl font-light tracking-tight leading-[1.1]">{t("sejarah.coreTitle")}</h3>
        <p className="mt-8 mx-auto max-w-[900px] text-2xl md:text-4xl font-light leading-[1.4] text-[#555]">
          {t("sejarah.coreText")}
        </p>
      </section>

    </div>
  );
}