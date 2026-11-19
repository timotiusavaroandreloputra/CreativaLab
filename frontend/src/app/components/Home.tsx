import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { Globe, ShoppingCart, Monitor, Settings } from "lucide-react";
import { useTranslation, Trans } from "react-i18next";
import ReCAPTCHA from "react-google-recaptcha";
import Header from "./Header";
import Footer from "./Footer";
import HeroCarousel from "./HeroCarousel";
import { addOrder } from "./Orderstore";

// Data Logo Klien (nama brand, tidak diterjemahkan)
const clientLogos = [
  { name: "Universitas Nusantara", logo: "/Universitasa%20Nusantara.png" },
  { name: "Nusantara Retail", logo: "/Nusantara%20Retail.png", scale: "scale-[1.3]" },
  { name: "Digikidz", logo: "/digikidz.png", scale: "scale-[1.2]" },
  { name: "GBI Taman Mahkota", logo: "/gbitamanmahkota.png", scale: "scale-[1.2]" },
  { name: "PT Sany Makmur Perkasa", logo: "/ptsanymakmurperkasa.png", scale: "scale-[1.2]" },
  { name: "Telkom", logo: "/telkom.png", scale: "scale-[1.2]" },
  { name: "HASHMICRO", logo: "/hashmicrosquare.png", scale: "scale-[1.2]" },
];

// Data Paket Layanan. Teks (judul, isi, tombol) ada di i18n.ts pada home.pkg.<key>.*
const packages = [
  { key: "company", icon: Globe, to: "/harga/company-profile", minH: "min-h-[376px]" },
  { key: "ecommerce", icon: ShoppingCart, to: "/harga/e-commerce", minH: "min-h-[355px]" },
  { key: "marketplace", icon: Monitor, to: "/harga/marketplace", minH: "min-h-[398px]" },
];

const HEX_CLIP = "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)";

type IconType = React.ComponentType<{ className?: string; strokeWidth?: number }>;

export default function Home() {
  const { t, i18n } = useTranslation();
  const { hash } = useLocation();

  // Judul tab ikut bahasa
  useEffect(() => {
    document.title = t("home.title");
  }, [t, i18n.language]);

  useEffect(() => {
    // Font Open Sans (dipakai di section paket & form)
    const id = "font-open-sans";
    if (!document.getElementById(id)) {
      const link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href =
        "https://fonts.googleapis.com/css2?family=Open+Sans:wght@300;400;600;700&display=swap";
      document.head.appendChild(link);
    }
  }, []);

  // Scroll otomatis ke bagian tertentu, misal "/#konsultasi" (dari halaman harga & Layanan)
  useEffect(() => {
    if (!hash) return;
    const timer = setTimeout(() => {
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
    return () => clearTimeout(timer);
  }, [hash]);

  return (
    <div className="min-h-screen bg-white font-sans selection:bg-neutral-900 selection:text-white overflow-x-hidden">
      <Header />

      {/* HERO CAROUSEL */}
      <section className="relative h-[max(680px,90svh)] md:h-[clamp(680px,90svh,820px)] bg-black overflow-hidden">
        <HeroCarousel />
      </section>

      {/* SECTION KLIEN */}
      <section className="w-full bg-white pt-20 md:pt-10 pb-20 md:pb-28 px-6 lg:px-12 overflow-visible">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center overflow-visible">

          {/* TEKS SEBELAH KIRI */}
          <div className="lg:col-span-6 text-neutral-800">
            <h2 className="text-3xl sm:text-4xl md:text-[42px] font-light leading-[1.18] tracking-tight mb-6">
              {t("home.clientsLead")}{" "}
              <span className="font-bold text-neutral-900 block mt-1 uppercase tracking-tight">
                {t("home.clientsStrong")}
              </span>{" "}
              {t("home.clientsTail")}
            </h2>
            <p className="text-sm md:text-base text-neutral-600 font-normal leading-relaxed max-w-xl">
              {t("home.clientsDesc")}
            </p>
          </div>

          {/* CLUSTER HEXAGON */}
          <div className="lg:col-span-6 flex flex-col items-center justify-center pt-14 pb-10 overflow-visible">

            {/* Baris 1: 2 Hexagon */}
            <div className="flex justify-center gap-3 sm:gap-4 relative z-10 overflow-visible">
              <HexCard item={clientLogos[0]} />
              <HexCard item={clientLogos[1]} />
            </div>

            {/* Baris 2: 3 Hexagon */}
            <div className="flex justify-center gap-3 sm:gap-4 -mt-6 sm:-mt-8 relative z-20 overflow-visible">
              <HexCard item={clientLogos[2]} />
              <HexCard item={clientLogos[3]} />
              <HexCard item={clientLogos[4]} />
            </div>

            {/* Baris 3: 2 Hexagon */}
            <div className="flex justify-center gap-3 sm:gap-4 -mt-6 sm:-mt-8 relative z-10 overflow-visible">
              <HexCard item={clientLogos[5]} />
              <HexCard item={clientLogos[6]} />
            </div>

          </div>

        </div>
      </section>

      {/* WRAPPER GRADASI: putih -> abu muda (#E6E6E6), ada glow putih tipis di tengah */}
      <div
        style={{
          background:
            "radial-gradient(ellipse 70% 35% at 50% 22%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0) 70%), linear-gradient(to bottom, #FFFFFF 0%, #F7F7F7 12%, #EFEFEF 40%, #EAEAEA 72%, #E6E6E6 100%)",
        }}
      >
        {/* SECTION PAKET LAYANAN */}
        <section
          className="w-full pt-8 pb-16 px-6"
          style={{ fontFamily: "'Open Sans', sans-serif" }}
        >
          <div className="max-w-[960px] mx-auto">
            {/* Heading */}
            <div className="text-center text-[#262626]">
              <h3 className="text-[18px] sm:text-[24px] font-light tracking-[0.04em] leading-[1.3]">
                <Trans
                  i18nKey="home.pkgHeading"
                  components={{
                    em: <span className="font-semibold underline underline-offset-4 decoration-[#8A8A8A] decoration-1" />,
                    br: <br />,
                  }}
                />
              </h3>
              <p className="mt-3 text-[13px] sm:text-[14.5px] leading-[1.75] tracking-[0.04em] text-[#4D4D4D]">
                <Trans
                  i18nKey="home.pkgDesc"
                  components={{
                    br: <br className="hidden sm:block" />,
                    b: <b />,
                    s: <s />,
                  }}
                />
              </p>
            </div>

            {/* Kartu paket */}
            <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-12 items-start">
              {packages.map((pkg) => (
                <div key={pkg.key} className="flex flex-col items-center">
                  <PackageCard pkg={pkg} />
                  <GoogleNote />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION CUSTOM + FORM */}
        <section
          id="konsultasi"
          className="w-full pt-4 pb-10 px-6"
          style={{ fontFamily: "'Open Sans', sans-serif" }}
        >
          {/* Semua ukuran di dalam sini memakai px asli Nectar, lalu diskala lewat zoom.
              Ubah angka zoom kalau mau lebih besar / kecil (1 = ukuran asli Nectar).

              Layout responsif (supaya form tidak kepotong di lebar tablet):
              - < md  (di bawah 768px)  : 1 kolom (kartu Custom lalu form)
              - md    (768 - 1023px)    : 2 kolom (kartu Custom + form), logo CL disembunyikan
              - lg    (1024px ke atas)  : 3 kolom (logo CL + kartu Custom + form)
              Lebar 3 kolom = 300 + 320 + 288 + 2x60 gap = 1028px (x zoom 0.9 = ~925px),
              jadi baru boleh dipakai saat layar cukup lebar (lg). */}
          <div
            className="max-w-[1028px] mx-auto grid grid-cols-1 md:grid-cols-[320px_288px] lg:grid-cols-[300px_320px_288px] md:justify-center gap-x-[60px] gap-y-12 items-start justify-items-center md:justify-items-stretch"
            style={{ zoom: 0.9 }}
          >
            {/* Logo Creativa Laboratorium (di samping kartu Custom, sejajar puncak hexagon). Hanya tampil di lg ke atas */}
            <div className="hidden lg:flex w-[260px] flex-col items-center lg:justify-self-start">
              <img
                src="/logo.png"
                alt="Creativa Laboratorium"
                className="w-[260px] h-[260px] object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
              <span
                className="mt-5 w-full text-center text-[38px] leading-none font-black tracking-[0.04em] text-[#262626]"
                style={{ fontFamily: "'Cinzel', serif" }}
              >
                CREATIVA
              </span>
              <span
                className="-mt-1 w-full text-center pl-[0.3em] text-[16px] leading-none tracking-[0.3em] uppercase text-[#6B6B6B]"
                style={{ fontFamily: "'Cinzel', serif" }}
              >
                Laboratorium
              </span>
            </div>

            {/* Kartu Custom */}
            <div className="relative w-full max-w-[320px] pt-[39px]">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 z-10">
                <HexIcon Icon={Settings} w={70} h={78} iconClass="w-9 h-9" />
              </div>
              <div className="bg-[#FAFAFA] border border-[#D9D9D9] rounded-[24px] shadow-[0_8px_24px_rgba(0,0,0,0.08)] px-[38px] pt-[46px] pb-[40px] min-h-[411px] text-center">
                <h4 className="text-[21px] leading-[28px] font-semibold tracking-[0.04em] text-[#262626]">
                  {t("home.custom.title")}
                </h4>
                <span className="mx-auto mt-2 block h-px w-10 bg-[#A8A8A8]" />
                <p className="mt-[12px] text-[14px] leading-[23.5px] text-[#262626]">
                  <Trans i18nKey="home.custom.body" components={{ b: <b /> }} />
                </p>
              </div>
            </div>

            {/* Form */}
            <ContactForm />
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
}

// Hexagon charcoal dengan ring abu tipis untuk ikon di atas kartu
function HexIcon({
  Icon,
  w = 52,
  h = 60,
  iconClass = "w-6 h-6",
}: {
  Icon: IconType;
  w?: number;
  h?: number;
  iconClass?: string;
}) {
  return (
    <div
      className="bg-[#BDBDBD] flex items-center justify-center"
      style={{ width: w, height: h, clipPath: HEX_CLIP }}
    >
      <div
        className="bg-gradient-to-br from-[#7C7C7C] to-[#3F3F3F] flex items-center justify-center"
        style={{ width: w - 4, height: h - 5, clipPath: HEX_CLIP }}
      >
        <Icon className={`${iconClass} text-white`} strokeWidth={1.4} />
      </div>
    </div>
  );
}

// Kartu paket (dipakai 3 paket). Teks diambil dari i18n lewat pkg.key
function PackageCard({
  pkg,
}: {
  pkg: { key: string; icon: IconType; to: string; minH: string };
}) {
  const { t } = useTranslation();
  return (
    <div className="relative w-full max-w-[300px] pt-[37px]">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 z-10">
        <HexIcon Icon={pkg.icon} w={64} h={74} iconClass="w-7 h-7" />
      </div>
      <div
        className={`bg-[#FAFAFA] border border-[#D9D9D9] rounded-[32px] shadow-[0_8px_24px_rgba(0,0,0,0.08)] px-7 pt-[34px] pb-7 text-center flex flex-col items-center ${pkg.minH}`}
      >
        <h4 className="text-[19px] font-semibold tracking-[0.04em] text-[#262626]">
          {t(`home.pkg.${pkg.key}.title`)}
        </h4>
        <span className="mt-2.5 block h-px w-10 bg-[#A8A8A8]" />
        <p className="mt-3 text-[13px] leading-[22px] text-[#262626]">
          <Trans i18nKey={`home.pkg.${pkg.key}.body`} components={{ b: <b /> }} />
        </p>
        <Link
          to={pkg.to}
          className="mt-5 block w-full max-w-[236px] cursor-pointer text-center no-underline rounded-full bg-gradient-to-br from-[#7C7C7C] to-[#3F3F3F] hover:from-[#6E6E6E] hover:to-[#303030] shadow-[0_3px_8px_rgba(0,0,0,0.18)] transition-colors text-white font-bold text-[15px] leading-[22px] py-2 px-4"
          style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
        >
          {t(`home.pkg.${pkg.key}.cta`)}
        </Link>
      </div>
    </div>
  );
}

// Catatan "Gratis 1 email profesional dari Google Workspace" di bawah tiap kartu.
// - text-center: rata tengah di bawah kartu.
// - lg:whitespace-nowrap: di desktop tetap satu baris.
// - Di layar sempit boleh turun baris, tapi "Google Workspace" tidak pernah terpecah.
function GoogleNote() {
  const { t } = useTranslation();
  return (
    <p className="mt-3 text-center text-[13px] text-[#4D4D4D] lg:whitespace-nowrap">
      {t("home.googleFrom")}{" "}
      <span className="whitespace-nowrap">
        <span className="font-semibold">
          <span className="text-[#4285F4]">G</span>
          <span className="text-[#EA4335]">o</span>
          <span className="text-[#FBBC05]">o</span>
          <span className="text-[#4285F4]">g</span>
          <span className="text-[#34A853]">l</span>
          <span className="text-[#EA4335]">e</span>
        </span>{" "}
        <span className="font-bold">Workspace</span>
      </span>
    </p>
  );
}

// Form kontak: perilakunya disamakan dengan form di halaman Pilih Paket
function ContactForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [f, setF] = useState({
    klien: "",
    email: "",
    telepon: "",
    perusahaan: "",
    jabatan: "",
    urlWebsite: "",
    masalah: "",
  });
  const [hasWebsite, setHasWebsite] = useState<"sudah" | "belum" | "">("");
  const [error, setError] = useState("");
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setF((s) => ({ ...s, [k]: e.target.value }));

  const labelCls = "block text-[#262626] mb-[9px] leading-[14px]";
  const labelStyle = { fontSize: "12px" } as const;
  const inputCls =
    "w-full h-[40px] rounded-full bg-white border border-[#D4D4D4] px-4 text-[#262626] placeholder:text-[#A3A3A3] outline-none focus:border-[#6B6B6B] focus:bg-white transition-colors";
  const inputStyle = { fontSize: "14px" } as const;
  const req = <span className="text-red-500">*</span>;
  const radioStyle = { width: "13px", height: "13px", margin: 0, accentColor: "#2B2B2B" } as const;
  const radioRow = "flex items-center gap-[6px] h-5 cursor-pointer text-[#262626]";
  const radioText = { fontSize: "12.5px", lineHeight: "1" } as const;

  return (
    <form
      className="w-full"
      style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
      onSubmit={(e) => {
        e.preventDefault();
        if (!hasWebsite) {
          setError(t("home.form.errWebsite"));
          return;
        }
        if (!captchaToken) {
          setError(
            t("home.form.errCaptcha", {
              defaultValue: "Centang dulu kotak \"I'm not a robot\".",
            })
          );
          return;
        }
        setError("");
        const order = addOrder({
          klien: f.klien.trim(),
          email: f.email.trim(),
          telepon: f.telepon.trim(),
          perusahaan: f.perusahaan.trim(),
          jabatan: f.jabatan.trim(),
          punyaWebsite: hasWebsite,
          urlWebsite: f.urlWebsite.trim(),
          masalah: f.masalah.trim(),
          jenis: "konsultasi",
          paket: "Konsultasi (belum memilih paket)",
          nominal: 0,
          rencanaBayar: undefined,
        });
        navigate(`/pesanan/${order.id}`);
      }}
    >
      <div className="space-y-[21px]">
        <div>
          <label className={labelCls} style={labelStyle}>{t("home.form.name")}{req}</label>
          <input type="text" required value={f.klien} onChange={set("klien")} className={inputCls} style={inputStyle} />
        </div>
        <div>
          <label className={labelCls} style={labelStyle}>{t("home.form.email")}{req}</label>
          <input type="email" required value={f.email} onChange={set("email")} placeholder={t("home.form.emailPh")} className={inputCls} style={inputStyle} />
        </div>
        <div>
          <label className={labelCls} style={labelStyle}>{t("home.form.phone")}{req}</label>
          <input type="tel" required value={f.telepon} onChange={set("telepon")} placeholder="081......." className={inputCls} style={inputStyle} />
        </div>
        <div>
          <label className={labelCls} style={labelStyle}>{t("home.form.company")}{req}</label>
          <input type="text" required value={f.perusahaan} onChange={set("perusahaan")} placeholder={t("home.form.companyPh")} className={inputCls} style={inputStyle} />
        </div>
        <div>
          <label className={labelCls} style={labelStyle}>{t("home.form.position")}</label>
          <input type="text" value={f.jabatan} onChange={set("jabatan")} placeholder={t("home.form.positionPh")} className={inputCls} style={inputStyle} />
        </div>

        {/* Sudah ada website */}
        <div>
          <label className={labelCls} style={labelStyle}>
            {t("home.form.hasSite")}{req}
          </label>
          <div className="pl-[5px] space-y-[7px]">
            {(["sudah", "belum"] as const).map((v) => (
              <label key={v} className={radioRow} style={radioText}>
                <input
                  type="radio"
                  name="website"
                  checked={hasWebsite === v}
                  onChange={() => {
                    setHasWebsite(v);
                    setError("");
                    if (v === "belum") setF((s) => ({ ...s, urlWebsite: "" }));
                  }}
                  style={radioStyle}
                />
                {v === "sudah" ? t("home.form.yes") : t("home.form.no")}
              </label>
            ))}
          </div>
        </div>

        {/* Alamat website: hanya muncul kalau sudah punya website */}
        {hasWebsite === "sudah" && (
          <div>
            <label className={labelCls} style={labelStyle}>
              {t("home.form.siteUrl")}
            </label>
            <input type="text" value={f.urlWebsite} onChange={set("urlWebsite")} placeholder="www......." className={inputCls} style={inputStyle} />
          </div>
        )}

        {/* Masalah / kebutuhan: muncul setelah memilih Sudah/Belum, label ikut pilihan */}
        {hasWebsite && (
          <div>
            <label className={labelCls} style={labelStyle}>
              {hasWebsite === "sudah" ? t("home.form.problemHas") : t("home.form.problemNone")}
              {req}
            </label>
            <textarea
              required
              value={f.masalah}
              onChange={set("masalah")}
              placeholder={hasWebsite === "sudah" ? t("home.form.problemHasPh") : t("home.form.problemNonePh")}
              className="w-full h-[66px] rounded-[18px] bg-white border border-[#D4D4D4] px-4 py-2 text-[#262626] placeholder:text-[#A3A3A3] outline-none focus:border-[#6B6B6B] focus:bg-white transition-colors resize-y overflow-hidden"
              style={{ fontSize: "14px", lineHeight: "1.4" }}
            />
          </div>
        )}

        {/* reCAPTCHA asli. Widget aslinya selebar 304px, jadi diperkecil sedikit
            supaya muat di kolom form (288px). Ubah angka scale kalau perlu. */}
        <div style={{ height: "70px" }}>
          <div style={{ transform: "scale(0.9)", transformOrigin: "left top", width: "304px" }}>
            <ReCAPTCHA
              sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY}
              onChange={(token) => {
                setCaptchaToken(token);
                setError("");
              }}
              onExpired={() => setCaptchaToken(null)}
            />
          </div>
        </div>

        {error && (
          <p role="alert" className="text-[12.5px] text-red-600">
            {error}
          </p>
        )}

        <div className="pt-[14px]">
          <button
            type="submit"
            className="cursor-pointer rounded-full bg-gradient-to-br from-[#7C7C7C] to-[#3F3F3F] hover:from-[#6E6E6E] hover:to-[#303030] shadow-[0_3px_8px_rgba(0,0,0,0.18)] transition-colors text-white font-bold min-w-[114px] h-[38px] px-5"
            style={{ fontSize: "12.5px" }}
          >
            {t("home.form.submit")}
          </button>
        </div>
      </div>
    </form>
  );
}

// Komponen Card Hexagon dengan Filter Drop-Shadow 6 Sisi
function HexCard({ item }: { item: { name: string; logo: string } }) {
  return (
    <div className="relative group cursor-pointer transition-all duration-300 hover:-translate-y-1.5 hover:z-30 filter drop-shadow-[0_12px_20px_rgba(0,0,0,0.08)] hover:drop-shadow-[0_20px_30px_rgba(0,0,0,0.15)]">
      <div
        className="w-28 h-32 sm:w-36 sm:h-40 bg-white flex items-center justify-center p-4 sm:p-6 transition-colors duration-300 group-hover:bg-neutral-50"
        style={{ clipPath: HEX_CLIP }}
      >
        <img
          src={item.logo}
          alt={item.name}
          className="max-w-[80%] max-h-[60%] object-contain transition-all duration-300 group-hover:scale-110"
          onError={(e) => {
            const target = e.currentTarget;
            target.style.display = "none";
            if (target.parentElement) {
              const textNode = document.createElement("span");
              textNode.className = "text-xs font-bold text-neutral-800 text-center px-2";
              textNode.innerText = item.name;
              target.parentElement.appendChild(textNode);
            }
          }}
        />
      </div>
    </div>
  );
}