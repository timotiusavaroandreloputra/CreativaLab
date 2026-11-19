import React, { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import ReCAPTCHA from "react-google-recaptcha";
import { findPlan, SITE_LABEL } from "./Hargawebsite";
import type { SiteType } from "./Hargawebsite";
import { addOrder, dpAmount, rupiah } from "./Orderstore";
import type { Jenis } from "./Orderstore";

// "Rp 6.656.000" -> 6656000
const parseRupiah = (s: string) => parseInt(s.replace(/\D/g, ""), 10) || 0;

export default function PilihPaket() {
  const [params] = useSearchParams();

  // Paket dibaca dari URL (?jenis=company-profile&paket=Business), harganya
  // diambil dari daftar harga resmi, bukan dari URL, supaya tidak bisa diubah.
  const jenisParam = params.get("jenis") || "";
  const namaParam = params.get("paket") || "";
  const plan = jenisParam && namaParam ? findPlan(jenisParam, namaParam) : undefined;
  const nominal = plan ? parseRupiah(plan.price) : 0;
  const label = plan ? `${SITE_LABEL[jenisParam as SiteType]} - ${plan.name}` : "";

  // Font Open Sans (sama seperti di Home)
  useEffect(() => {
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

  return (
    <section
      className="w-full min-h-[70vh] px-6 pt-[110px] lg:pt-[150px] pb-20"
      style={{
        fontFamily: "'Open Sans', sans-serif",
        background:
          "linear-gradient(to bottom, #FFFFFF 0%, #F7F7F7 12%, #EFEFEF 40%, #EAEAEA 72%, #E6E6E6 100%)",
      }}
    >
      {/* Ubah angka zoom kalau mau lebih besar / kecil (1 = ukuran asli) */}
      <div
        className="max-w-[780px] mx-auto grid grid-cols-1 md:grid-cols-[260px_288px] justify-center gap-x-[80px] gap-y-12 items-start justify-items-center md:justify-items-stretch"
        style={{ zoom: 0.9 }}
      >
        {/* Logo Creativa Laboratorium */}
        <div className="flex w-[260px] max-w-full flex-col items-center md:justify-self-start">
          <img
            src="/logo.png"
            alt="Creativa Laboratorium"
            className="w-[160px] h-[160px] md:w-[260px] md:h-[260px] object-contain"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
          <span
            className="mt-5 w-full text-center text-[28px] md:text-[38px] leading-[32px] md:leading-[42px] font-black tracking-[0.04em] text-[#262626]"
            style={{ fontFamily: "'Cinzel', serif" }}
          >
            CREATIVA
          </span>
          <span
            className="mt-1.5 w-full text-center pl-[0.3em] text-[13px] md:text-[16px] tracking-[0.3em] uppercase text-[#6B6B6B]"
            style={{ fontFamily: "'Cinzel', serif" }}
          >
            Laboratorium
          </span>
        </div>

        {/* Form */}
        <OrderForm
          hasPlan={!!plan}
          jenis={plan ? (jenisParam as Jenis) : "konsultasi"}
          paketLabel={plan ? label : "Konsultasi (belum memilih paket)"}
          nominal={nominal}
        />
      </div>
    </section>
  );
}

// Form pemesanan: menyimpan pesanan ke penyimpanan bersama, lalu membuka halaman status
function OrderForm({
  hasPlan,
  jenis,
  paketLabel,
  nominal,
}: {
  hasPlan: boolean;
  jenis: Jenis;
  paketLabel: string;
  nominal: number;
}) {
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
  const [rencanaBayar, setRencanaBayar] = useState<"dp" | "lunas" | "">("");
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

  // Pilihan pembayaran hanya muncul kalau paket (dan harganya) sudah jelas
  const showBayar = hasPlan && nominal > 0;
  const bayarOptions = [
    { v: "dp" as const, text: `DP 50% (${rupiah(dpAmount({ nominal }))})` },
    { v: "lunas" as const, text: `Bayar lunas (${rupiah(nominal)})` },
  ];

  return (
    <form
      className="w-full"
      style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
      onSubmit={(e) => {
        e.preventDefault();
        if (!hasWebsite) {
          setError("Pilih apakah kamu sudah memiliki website.");
          return;
        }
        if (!captchaToken) {
          setError("Centang dulu kotak \"I'm not a robot\".");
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
          jenis,
          paket: paketLabel,
          nominal,
          rencanaBayar: rencanaBayar || undefined,
        });
        navigate(`/pesanan/${order.id}`);
      }}
    >
      <div className="space-y-[21px]">
        <div>
          <label className={labelCls} style={labelStyle}>Nama Lengkap :{req}</label>
          <input type="text" required value={f.klien} onChange={set("klien")} className={inputCls} style={inputStyle} />
        </div>
        <div>
          <label className={labelCls} style={labelStyle}>Email :{req}</label>
          <input type="email" required value={f.email} onChange={set("email")} placeholder="alamat e-mail bisnis" className={inputCls} style={inputStyle} />
        </div>
        <div>
          <label className={labelCls} style={labelStyle}>Nomor handphone (WhatsApp) :{req}</label>
          <input type="tel" required value={f.telepon} onChange={set("telepon")} placeholder="081......." className={inputCls} style={inputStyle} />
        </div>
        <div>
          <label className={labelCls} style={labelStyle}>Nama Perusahaan/Bisnis :{req}</label>
          <input type="text" required value={f.perusahaan} onChange={set("perusahaan")} placeholder="PT. ....." className={inputCls} style={inputStyle} />
        </div>
        <div>
          <label className={labelCls} style={labelStyle}>Jabatan :</label>
          <input type="text" value={f.jabatan} onChange={set("jabatan")} placeholder="Owner, Direktur, Manager, IT, dll...." className={inputCls} style={inputStyle} />
        </div>

        {/* Sudah ada website */}
        <div>
          <label className={labelCls} style={labelStyle}>
            Sudah Ada Website{req}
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
                {v === "sudah" ? "Sudah" : "Belum"}
              </label>
            ))}
          </div>
        </div>

        {/* Pilih pembayaran (opsional): name dan state terpisah dari pertanyaan website */}
        {showBayar && (
          <div>
            <label className={labelCls} style={labelStyle}>Pilih Pembayaran</label>
            <div className="pl-[5px] space-y-[7px]">
              {bayarOptions.map(({ v, text }) => (
                <label key={v} className={radioRow} style={radioText}>
                  <input
                    type="radio"
                    name="bayar"
                    checked={rencanaBayar === v}
                    onChange={() => setRencanaBayar(v)}
                    style={radioStyle}
                  />
                  {text}
                </label>
              ))}
              {rencanaBayar && (
                <button
                  type="button"
                  onClick={() => setRencanaBayar("")}
                  className="cursor-pointer text-[12px] text-[#6B6B6B] underline underline-offset-2"
                >
                  Hapus pilihan
                </button>
              )}
            </div>
            <p className="mt-2 text-[11.5px] leading-snug text-[#6B6B6B]"></p>
          </div>
        )}

        {hasWebsite === "sudah" && (
          <div>
            <label className={labelCls} style={labelStyle}>
              Alamat Website :
            </label>
            <input type="text" value={f.urlWebsite} onChange={set("urlWebsite")} placeholder="www......." className={inputCls} style={inputStyle} />
          </div>
        )}

        {hasWebsite && (
          <div>
            <label className={labelCls} style={labelStyle}>
              {hasWebsite === "sudah" ? "Apa Masalah Websitemu? :" : "Website seperti apa yang kamu butuhkan? :"}
              {req}
            </label>
            <textarea
              required
              value={f.masalah}
              onChange={set("masalah")}
              placeholder={hasWebsite === "sudah" ? "Kami membutuhkan bantuan dalam..." : "Kami ingin membuat website untuk..."}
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
            {hasPlan ? "PESAN SEKARANG" : "HUBUNGI"}
          </button>
        </div>
      </div>
    </form>
  );
}