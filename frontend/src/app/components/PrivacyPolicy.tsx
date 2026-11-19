import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

export default function PrivacyPolicy() {
  const { i18n } = useTranslation();

  // Mendefinisikan variabel lang dengan aman
  const code = i18n.language?.split("-")[0];
  const lang = code === "en" || code === "zh" ? code : "id";

  // true = tulisan "CREATIVA LABORATORIUM" tampil, false = tinggal logonya
  const [showText, setShowText] = useState(true);

  const docTitles = {
    id: "Kebijakan Privasi @Creativa Laboratorium",
    en: "Privacy Policy @Creativa Laboratorium",
    zh: "隐私政策 @Creativa Laboratorium",
  };

  useEffect(() => {
    document.title = docTitles[lang as keyof typeof docTitles] || docTitles.id;
    window.scrollTo(0, 0);
  }, [lang]);

  // Animasi header: scroll ke bawah -> tulisan menyusut (tinggal logo),
  // scroll ke atas -> tulisan muncul lagi. Di paling atas halaman tulisan selalu tampil.
  useEffect(() => {
    const THRESHOLD = 6; // abaikan gerakan scroll yang sangat kecil
    let lastY = window.scrollY;
    let ticking = false;

    const update = () => {
      const y = window.scrollY;
      const dy = y - lastY;
      if (y <= 8) {
        setShowText(true);
        lastY = y;
      } else if (dy > THRESHOLD) {
        setShowText(false);
        lastY = y;
      } else if (dy < -THRESHOLD) {
        setShowText(true);
        lastY = y;
      }
      ticking = false;
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Kamus konten teks halaman
  const content = {
    id: {
      subtitle: "",
      title: "KEBIJAKAN PRIVASI",
      p1: "Semua informasi pribadi dan bisnis yang Anda berikan diperlakukan dengan sangat rahasia. Data Anda tidak akan pernah dijual, dibarter atau ditransfer ke pihak manapun tanpa izin dari Anda.",
      p2: "Bagian di bawah ini menjelaskan dengan detail tentang informasi yang dikumpulkan oleh Creativa Laboratorium dari Anda, mengapa dikumpulkan dan bagaimana informasi itu dapat digunakan.",
      sec1Title: "1. PENGUMPULAN INFORMASI",
      sec1List: [
        "Profil & Kebutuhan: Kami mungkin meminta Anda untuk memberikan sejumlah informasi, termasuk informasi untuk membuat profil (misal email, nomor WhatsApp) dan preferensi tentang jasa pembuatan website.",
        "Analisis Perilaku: Kami melakukan tracking, mengumpulkan, dan menganalisis informasi perilaku pengunjung secara anonim (seperti jam kunjungan, browser yang digunakan, dan halaman yang dikunjungi) tanpa mengetahui data pribadi.",
        "Keamanan: Kami mencatat aktivitas dan mengelola jejak penggunaan website untuk mendeteksi, mencegah penipuan, dan tindakan ilegal lainnya.",
        "Anti-Spam: Kami tidak akan mengirim spam yang tidak diminta, dan tidak akan memberikan detail Anda kepada pihak manapun kecuali Anda telah memberi izin untuk keperluan khusus."
      ],
      sec2Title: "2. EMAIL, TELEPON, SMS, DAN WHATSAPP",
      sec2Text: "Ketika Anda mengisi form dan mengutarakan minat Anda terhadap jasa pembuatan website kami, kami akan menyimpan informasi ini untuk menjawab pertanyaan dan berkomunikasi dengan Anda lebih lanjut. Jika Anda menjadi pelanggan kami, kami diharuskan untuk terus menghubungi Anda untuk memberitahukan pengembangan, kemajuan, atau hal-hal terkait kinerja website Anda.",
      sec3Title: "3. WEB BROWSER COOKIES",
      sec3Sub: "Situs web kami menggunakan cookie untuk meningkatkan pengalaman pengunjung website:",
      sec3List: [
        "Web browser pengunjung menempatkan cookie pada hard drive lokal untuk tujuan pencatatan dan pelacakan informasi lainnya.",
        "Pengunjung dapat memilih untuk mematikan cookie pada web browser mereka, atau untuk memberikan notifikasi ketika cookie dikirim.",
        "Jika hal tersebut dilakukan, beberapa bagian website ini mungkin tidak dapat berjalan dengan baik."
      ],
      sec4Title: "4. DISCLAIMER & HAK CIPTA",
      sec4Text: "Kami tidak bertanggung jawab kepada siapa pun atas kehilangan atau kerusakan yang mungkin timbul dari penggunaan website kami dan segala isinya, serta tidak bertanggung jawab atas isi situs web lain yang memiliki tautan ke website kami. Hak cipta dalam semua materi yang terkandung dalam situs web ini adalah milik kami dan tidak boleh disalin atau diadaptasi tanpa izin tertulis sebelumnya.",
      sec5Title: "5. MENGHUBUNGI KAMI & YURISDIKSI",
      sec5Text: "Jika Anda memiliki pertanyaan tentang Kebijakan Privasi ini, silakan hubungi kami. Secara hukum, yurisdiksi kami tunduk dan diatur oleh ketentuan dengan persetujuan bahwa Pengadilan Negeri Jakarta Pusat akan memiliki yurisdiksi eksklusif sehubungan dengan setiap perselisihan hukum.",
      updated: "Terakhir diperbarui: January 2025 | @Creativa Laboratorium."
    },
    en: {
      subtitle: "Privacy Policy & Digital Service Commitment",
      title: "PRIVACY POLICY",
      p1: "All personal and business information you provide is treated with strict confidentiality. Your data will never be sold, bartered, or transferred to any party without your permission.",
      p2: "The section below explains in detail what information Creativa Laboratorium collects from you, why it is collected, and how it can be used.",
      sec1Title: "1. INFORMATION COLLECTION",
      sec1List: [
        "Profile & Needs: We may ask you to provide certain information, including data to create a profile (e.g., email, WhatsApp number) and preferences regarding website creation services.",
        "Behavioral Analysis: We track, collect, and analyze visitor behavior information anonymously (such as visit times, browser used, and pages visited) without knowing personal data.",
        "Security: We log activities and manage website usage trails to detect and prevent fraud and other illegal actions.",
        "Anti-Spam: We will not send unsolicited spam, and will not provide your details to any party unless you have given permission for a specific purpose."
      ],
      sec2Title: "2. EMAIL, TELEPHONE, SMS, AND WHATSAPP",
      sec2Text: "When you fill out a form and express your interest in our website creation services, we will store this information to answer your questions and communicate with you further. If you become our client, we are required to continue contacting you to inform you of the development, progress, or performance-related matters of your website.",
      sec3Title: "3. WEB BROWSER COOKIES",
      sec3Sub: "Our website uses cookies to enhance the website visitor experience:",
      sec3List: [
        "The visitor's web browser places cookies on the local hard drive for recording purposes and tracking other information.",
        "Visitors can choose to disable cookies in their web browser or to receive a notification when cookies are sent.",
        "If this is done, some parts of this website may not function properly."
      ],
      sec4Title: "4. DISCLAIMER & COPYRIGHT",
      sec4Text: "We are not responsible to anyone for any loss or damage that may arise from the use of our website and all its contents, nor are we responsible for the content of other websites linked to ours. The copyright in all materials contained on this website belongs to us and may not be copied or adapted without prior written permission.",
      sec5Title: "5. CONTACT US & JURISDICTION",
      sec5Text: "If you have questions about this Privacy Policy, please contact us. Legally, our jurisdiction is subject to and governed by the provisions agreeing that the Central Jakarta District Court will have exclusive jurisdiction regarding any legal disputes.",
      updated: "Last updated: October 2026 — Creativa Laboratorium."
    },
    zh: {
      subtitle: "隐私政策与数字服务承诺",
      title: "隐私政策",
      p1: "您提供的所有个人和商业信息都将得到严格保密。未经您的许可，您的数据绝不会被出售、交换或转移给任何一方。",
      p2: "以下部分详细说明了 Creativa Laboratorium 从您那里收集了哪些信息，收集的原因以及这些信息将如何被使用。",
      sec1Title: "1. 信息收集",
      sec1List: [
        "个人资料与需求: 我们可能会要求您提供某些信息，包括用于创建个人资料的数据（例如电子邮件、WhatsApp 号码）以及对网站建设服务的偏好。",
        "行为分析: 我们以匿名方式跟踪、收集和分析访客行为信息（例如访问时间、使用的浏览器和访问的页面），而不获取个人数据。",
        "安全: 我们记录活动并管理网站使用痕迹，以检测和防止欺诈及其他非法行为。",
        "反垃圾邮件: 我们不会发送未经请求的垃圾邮件，也不会向任何一方提供您的详细信息，除非您出于特定目的给予了许可。"
      ],
      sec2Title: "2. 电子邮件、电话、短信和 WHATSAPP",
      sec2Text: "当您填写表格并表达对我们网站建设服务的兴趣时，我们将存储这些信息以回答您的问题并与您进一步沟通。如果您成为我们的客户，我们需要继续与您联系，以告知您网站的开发、进度或性能相关事宜。",
      sec3Title: "3. 网络浏览器 COOKIES",
      sec3Sub: "我们的网站使用 cookies 来增强网站访客体验：",
      sec3List: [
        "访客的网络浏览器会在本地硬盘上放置 cookies，用于记录目的和跟踪其他信息。",
        "访客可以选择在其网络浏览器中禁用 cookies 或在发送 cookies 时接收通知。",
        "如果这样做，本网站的某些部分可能无法正常运行。"
      ],
      sec4Title: "4. 免责声明与版权",
      sec4Text: "对于因使用我们的网站及其所有内容而可能产生的任何损失或损害，我们不对任何人负责，也不对链接到我们网站的其他网站的内容负责。本网站包含的所有材料的版权均属于我们，未经事先书面许可，不得复制或改编。",
      sec5Title: "5. 联系我们与管辖权",
      sec5Text: "如果您对本隐私政策有任何疑问，请联系我们。在法律上，我们的管辖权受相关条款的约束和管辖，同意雅加达中央地方法院对任何法律纠纷拥有专属管辖权。",
      updated: "最后更新于：2026年10月 — Creativa Laboratorium."
    }
  };

  const t = content[lang as keyof typeof content] || content.id;
  const sec1List = t.sec1List || [];
  const sec3List = t.sec3List || [];

  return (
    <div
      style={{ fontFamily: "'Source Sans Pro', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif" }}
      className="bg-white min-h-screen text-[#212529] selection:bg-blue-200 selection:text-black pb-16"
    >
      {/* HEADER BRANDING (menempel di atas): scroll ke bawah tinggal logo, scroll ke atas tulisan muncul */}
      <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/90 backdrop-blur">
        <div className="w-full max-w-[1140px] mx-auto px-5 sm:px-8 py-3 flex items-center">
          <img
            src="/logo.png"
            alt="Logo Creativa"
            className="w-[45px] h-[45px] flex-none object-contain"
          />
          <div
            className={`overflow-hidden whitespace-nowrap transition-[max-width,opacity,margin,transform] duration-500 ease-[cubic-bezier(0.22,0.61,0.36,1)] motion-reduce:transition-none ${
              showText
                ? "ml-3 max-w-[420px] translate-x-0 opacity-100"
                : "ml-0 max-w-0 -translate-x-3 opacity-0"
            }`}
          >
            <div className="leading-tight">
              <div className="text-[18px] font-bold text-black tracking-tight">CREATIVA LABORATORIUM</div>
              <div className="text-[12px] text-neutral-500">{t.subtitle}</div>
            </div>
          </div>
        </div>
      </header>

      <div className="w-full max-w-[1140px] mx-auto px-5 sm:px-8 pt-8 pb-8 md:pt-10 md:pb-10">

        {/* KONTEN */}
        <div className="text-[14px] leading-[1.6] space-y-8">
          <div>
            <h1 className="text-[20px] font-bold uppercase mb-3">{t.title}</h1>
            <p className="mb-3">{t.p1}</p>
            <p>{t.p2}</p>
          </div>

          <div>
            <h2 className="font-bold uppercase mb-2">{t.sec1Title}</h2>
            {/* List tanpa angka, diberi jarak antar poin */}
            <ul className="space-y-3">
              {sec1List.map((item, idx) => {
                const parts = item.split(":");
                // Handle if there's no colon in the text safely
                if (parts.length > 1) {
                  return (
                    <li key={idx}>
                      <strong>{parts[0]}:</strong> {parts.slice(1).join(":")}
                    </li>
                  );
                }
                return <li key={idx}>{item}</li>;
              })}
            </ul>
          </div>

          <div>
            <h2 className="font-bold uppercase mb-2">{t.sec2Title}</h2>
            <p>{t.sec2Text}</p>
          </div>

          <div>
            <h2 className="font-bold uppercase mb-2">{t.sec3Title}</h2>
            <p className="mb-3">{t.sec3Sub}</p>
            {/* List tanpa bullet hitam, menggunakan border kiri minimalis */}
            <ul className="pl-4 space-y-2 border-l-2 border-neutral-200 text-neutral-700">
              {sec3List.map((liText, idx) => (
                <li key={idx}>{liText}</li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-bold uppercase mb-2">{t.sec4Title}</h2>
            <p>{t.sec4Text}</p>
          </div>

          <div>
            <h2 className="font-bold uppercase mb-2">{t.sec5Title}</h2>
            <p>{t.sec5Text}</p>
          </div>

          <div className="pt-6 border-t text-[13px] text-neutral-500">
            {t.updated}
          </div>

        </div>
      </div>
    </div>
  );
}