import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import Header from "./Header";
import Footer from "./Footer";
import LiquidGlass from "./ui/LiquidGlass";
import { DotArrow } from "./ui/DotIcons";

/* ================================================================== */
/*  HALAMAN BLOG (daftar + detail artikel)                             */
/*  /blog          -> daftar kartu artikel                             */
/*  /blog/:slug    -> halaman artikel (Back, daftar isi, Dive Deeper)  */
/*  Multi-bahasa: id / en / zh mengikuti pilihan bahasa di header.     */
/* ================================================================== */

const EASE = [0.16, 1, 0.3, 1] as const;
// Palet website Creativa (sama dengan Home.tsx)
const INK = "#262626"; // teks utama
const PAGE_BG =
  "radial-gradient(ellipse 70% 35% at 50% 22%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0) 70%), linear-gradient(to bottom, #FFFFFF 0%, #F7F7F7 12%, #EFEFEF 40%, #EAEAEA 72%, #E6E6E6 100%)";

/* ---------------- FOTO ----------------
   Foto ditaruh langsung di folder:  public/
   Di kode cukup panggil:            img("nama-file.jpeg")
   Contoh: public/email-domain.jpeg  ->  img("email-domain.jpeg")
   Kalau file belum ada, gradasi abu-abu (cover) tampil otomatis.
   Kalau nanti mau pindah ke subfolder (mis. public/blog), ubah IMG_DIR jadi "/blog". */
const IMG_DIR = "";
const img = (file: string) => `${IMG_DIR}/${file}`;

/* ---------------- BAHASA ---------------- */
type Lang = "id" | "en" | "zh";
type L<T> = Record<Lang, T>;

function pickLang(code?: string): Lang {
  const c = code?.split("-")[0];
  return c === "en" || c === "zh" ? c : "id";
}

// Teks antarmuka halaman blog
const UI = {
  back: { id: "Kembali", en: "Back", zh: "返回" },
  diveDeeper: { id: "Baca Selanjutnya", en: "Dive Deeper", zh: "深入阅读" },
  toc: { id: "Daftar isi", en: "Table of contents", zh: "目录" },
  prev: { id: "Sebelumnya", en: "Previous", zh: "上一篇" },
  next: { id: "Berikutnya", en: "Next", zh: "下一篇" },
  empty: { id: "Belum ada konten.", en: "No content yet.", zh: "暂无内容。" },
  notFound: { id: "Artikel tidak ditemukan.", en: "Article not found.", zh: "未找到该文章。" },
  backToBlog: { id: "Kembali ke Blog", en: "Back to Blog", zh: "返回博客" },
} satisfies Record<string, L<string>>;
const tr = (key: keyof typeof UI, lang: Lang) => UI[key][lang];

/* ---------------- DATA ----------------
   Semua isi di bawah ini CONTOH. Ganti dengan artikelmu sendiri.
   Setiap teks punya 3 versi: id (Indonesia), en (Inggris), zh (Mandarin).
   cover       = gradasi cadangan (dipakai kalau foto belum ada)
   image       = foto utama: kartu daftar, gambar utama artikel, carousel "Baca Selanjutnya"
   imageFit    = "cover"   -> foto memenuhi kotak (bagian tepi bisa terpotong)  [default]
                 "contain" -> foto tampil utuh, tidak terpotong (cocok untuk logo / screenshot)
   inlineImage = foto di tengah artikel (setelah paragraf pembuka)           */
type Fit = "cover" | "contain";
type RawSection = { id: string; title: L<string>; paragraphs: L<string[]> };
type RawPost = {
  slug: string;
  date: string;
  cover: string;
  image?: string; // foto utama, mis. img("email-domain.jpeg")
  imageFit?: Fit; // cara foto utama ditampilkan
  inlineImage?: string; // foto di tengah artikel, mis. img("email-domain-2.jpeg")
  inlineFit?: Fit; // cara foto tengah artikel ditampilkan
  tag: L<string>;
  title: L<string>;
  subtitle: L<string>;
  intro: L<string[]>;
  sections: RawSection[];
  footnote?: L<string>;
};

// Versi satu bahasa (dipakai komponen di bawah)
type Section = { id: string; title: string; paragraphs: string[] };
type Post = {
  slug: string;
  tag: string;
  date: string;
  title: string;
  subtitle: string;
  cover: string;
  image?: string;
  imageFit?: Fit;
  inlineImage?: string;
  inlineFit?: Fit;
  intro: string[];
  sections: Section[];
  footnote?: string;
};

const localize = (p: RawPost, lang: Lang): Post => ({
  slug: p.slug,
  date: p.date,
  cover: p.cover,
  image: p.image,
  imageFit: p.imageFit,
  inlineImage: p.inlineImage,
  inlineFit: p.inlineFit,
  tag: p.tag[lang],
  title: p.title[lang],
  subtitle: p.subtitle[lang],
  intro: p.intro[lang],
  sections: p.sections.map((s) => ({ id: s.id, title: s.title[lang], paragraphs: s.paragraphs[lang] })),
  footnote: p.footnote?.[lang],
});

const POSTS: RawPost[] = [
  {
    slug: "website-company-profile-yang-mendatangkan-klien",
    date: "07/10/26",
    cover: "linear-gradient(160deg,#fafafa 0%,#d9d9d9 50%,#9a9a9a 100%)",
    image: img("company-profile.png"),
    inlineImage: img("company-profile.png"),
    tag: { id: "WEBSITE", en: "WEBSITE", zh: "网站" },
    title: {
      id: "Website company profile yang benar-benar mendatangkan klien",
      en: "A company profile website that actually brings in clients",
      zh: "真正能带来客户的企业官网",
    },
    subtitle: {
      id: "Bukan sekadar tampil di Google: begini cara kami menyusun halaman, pesan, dan tombol ajakan supaya pengunjung berubah jadi calon klien.",
      en: "Not just showing up on Google: here's how we structure pages, messaging, and calls to action so visitors become prospects.",
      zh: "不只是出现在 Google 上：我们如何设计页面结构、信息表达和行动按钮，让访客变成潜在客户。",
    },
    intro: {
      id: [
        "Banyak perusahaan punya website, tetapi sedikit yang menjadikannya sumber klien. Biasanya masalahnya bukan di tampilan, melainkan di urutan informasi dan ajakan bertindak yang tidak jelas.",
        "Di Creativa Laboratorium, setiap website company profile kami mulai dari satu pertanyaan: apa yang harus dilakukan pengunjung setelah membaca halaman ini?",
      ],
      en: [
        "Many companies have a website, but few turn it into a source of clients. The problem is usually not the look, but the order of information and unclear calls to action.",
        "At Creativa Laboratorium, every company profile website starts with one question: what should visitors do after reading this page?",
      ],
      zh: [
        "很多公司都有网站，但很少有人把它变成获客渠道。问题通常不在外观，而在信息顺序和不清晰的行动号召。",
        "在 Creativa Laboratorium，每个企业官网都从一个问题开始：访客读完这个页面后应该做什么？",
      ],
    },
    sections: [
      {
        id: "mulai-dari-tujuan",
        title: {
          id: "Mulai dari tujuan, bukan dari desain",
          en: "Start from the goal, not the design",
          zh: "从目标出发，而不是从设计出发",
        },
        paragraphs: {
          id: [
            "Sebelum membuat satu pun mockup, kami menentukan tindakan utama yang diinginkan: mengisi form konsultasi, menghubungi WhatsApp, atau meminta penawaran.",
            "Tujuan ini menentukan susunan halaman. Semua elemen yang tidak membantu pengunjung mencapai tindakan tersebut akan dipindah atau dihapus.",
          ],
          en: [
            "Before making a single mockup, we define the main action we want: filling in a consultation form, messaging on WhatsApp, or requesting a quote.",
            "That goal shapes the page layout. Any element that doesn't help visitors reach that action gets moved or removed.",
          ],
          zh: [
            "在制作任何一个设计稿之前，我们会先确定希望访客采取的主要行动：填写咨询表单、联系 WhatsApp，或索取报价。",
            "这个目标决定了页面结构。凡是无助于访客完成该行动的元素，都会被移动或删除。",
          ],
        },
      },
      {
        id: "pesan-yang-jelas",
        title: {
          id: "Pesan yang jelas di layar pertama",
          en: "A clear message on the first screen",
          zh: "首屏传达清晰的信息",
        },
        paragraphs: {
          id: [
            "Pengunjung memutuskan bertahan atau pergi dalam beberapa detik. Layar pertama harus menjawab tiga hal: apa yang ditawarkan, untuk siapa, dan apa langkah berikutnya.",
            "Kami menguji kalimat utama dengan orang di luar tim. Kalau mereka tidak bisa menjelaskannya ulang dengan kata-kata sendiri, kalimatnya kami tulis ulang.",
          ],
          en: [
            "Visitors decide within seconds whether to stay or leave. The first screen must answer three things: what you offer, who it's for, and what the next step is.",
            "We test the main sentence with people outside the team. If they can't explain it back in their own words, we rewrite it.",
          ],
          zh: [
            "访客会在几秒内决定留下还是离开。首屏必须回答三件事：你提供什么、为谁提供，以及下一步是什么。",
            "我们会请团队以外的人测试主文案。如果他们不能用自己的话复述出来，我们就重写。",
          ],
        },
      },
      {
        id: "bukti-dan-kepercayaan",
        title: { id: "Bukti dan kepercayaan", en: "Proof and trust", zh: "证明与信任" },
        paragraphs: {
          id: [
            "Logo klien, studi kasus singkat, dan testimoni membantu pengunjung merasa aman. Letakkan di dekat tombol ajakan, bukan disembunyikan di halaman terpisah.",
            "Angka yang spesifik lebih meyakinkan daripada pujian umum. Satu hasil nyata lebih berharga daripada lima kalimat promosi.",
          ],
          en: [
            "Client logos, short case studies, and testimonials help visitors feel safe. Place them near the call-to-action button, not hidden on a separate page.",
            "Specific numbers are more convincing than general praise. One real result is worth more than five promotional sentences.",
          ],
          zh: [
            "客户标志、简短案例和评价能让访客更安心。把它们放在行动按钮附近，而不是藏在单独的页面里。",
            "具体的数字比笼统的赞美更有说服力。一个真实的成果胜过五句宣传语。",
          ],
        },
      },
      {
        id: "langkah-berikutnya",
        title: { id: "Langkah berikutnya", en: "Next steps", zh: "下一步" },
        paragraphs: {
          id: [
            "Setelah website tayang, pekerjaan belum selesai. Kami memantau halaman mana yang dibaca, di mana pengunjung berhenti, dan memperbaikinya setiap bulan.",
          ],
          en: [
            "Once the website is live, the work isn't done. We track which pages get read, where visitors drop off, and improve them every month.",
          ],
          zh: ["网站上线后，工作并没有结束。我们会跟踪哪些页面被阅读、访客在哪里离开，并每月持续优化。"],
        },
      },
    ],
    footnote: {
      id: "Contoh isi artikel. Ganti dengan tulisanmu sendiri di file BlogPage.tsx bagian POSTS.",
      en: "Sample article content. Replace it with your own writing in the POSTS section of BlogPage.tsx.",
      zh: "示例文章内容。请在 BlogPage.tsx 的 POSTS 部分替换为你自己的文章。",
    },
  },
  {
    slug: "membangun-toko-online-dari-nol",
    date: "02/10/26",
    cover: "linear-gradient(160deg,#bdbdbd 0%,#7c7c7c 55%,#3f3f3f 100%)",
    image: img("toko-online.jpg"),
    inlineImage: img("toko-online.jpg"),
    tag: { id: "E-COMMERCE", en: "E-COMMERCE", zh: "电商" },
    title: {
      id: "Membangun toko online dari nol: apa yang perlu disiapkan",
      en: "Building an online store from scratch: what to prepare",
      zh: "从零开始搭建网店：需要准备什么",
    },
    subtitle: {
      id: "Produk, foto, pembayaran, dan pengiriman. Daftar persiapan sebelum toko online kamu dibuka.",
      en: "Products, photos, payments, and shipping. A preparation checklist before your online store opens.",
      zh: "商品、图片、支付和物流。网店开业前的准备清单。",
    },
    intro: {
      id: ["Toko online yang siap jual membutuhkan lebih dari sekadar katalog. Ada empat hal yang paling sering terlupa saat persiapan."],
      en: ["A ready-to-sell online store takes more than a catalog. Four things are most often forgotten during preparation."],
      zh: ["一个可以直接开卖的网店，需要的不只是商品目录。筹备时最容易被遗忘的有四件事。"],
    },
    sections: [
      {
        id: "produk-dan-foto",
        title: { id: "Produk dan foto", en: "Products and photos", zh: "商品与图片" },
        paragraphs: {
          id: ["Foto yang konsisten dan deskripsi yang jujur mengurangi pertanyaan dan pengembalian barang."],
          en: ["Consistent photos and honest descriptions reduce questions and returns."],
          zh: ["统一的图片和真实的描述可以减少咨询和退货。"],
        },
      },
      {
        id: "pembayaran",
        title: { id: "Pembayaran dan pengiriman", en: "Payments and shipping", zh: "支付与物流" },
        paragraphs: {
          id: ["Sediakan metode pembayaran yang dipakai pelangganmu, dan tampilkan ongkos kirim sebelum checkout."],
          en: ["Offer the payment methods your customers actually use, and show shipping costs before checkout."],
          zh: ["提供顾客实际使用的支付方式，并在结账前显示运费。"],
        },
      },
      {
        id: "setelah-dibuka",
        title: { id: "Setelah toko dibuka", en: "After the store opens", zh: "开业之后" },
        paragraphs: {
          id: ["Pantau produk yang paling sering dilihat tetapi jarang dibeli. Biasanya itu petunjuk paling jelas untuk perbaikan."],
          en: ["Watch for products that are viewed often but rarely bought. They are usually the clearest hint for improvement."],
          zh: ["留意浏览量高但很少被购买的商品，它们通常是最明确的改进线索。"],
        },
      },
    ],
  },
  {
    slug: "kenapa-website-lambat",
    date: "25/09/26",
    cover: "linear-gradient(160deg,#e6e6e6 0%,#a8a8a8 50%,#5a5a5a 100%)",
    image: img("website-lambat.jpeg"),
    inlineImage: img("website-lambat.jpeg"),
    tag: { id: "PERFORMA", en: "PERFORMANCE", zh: "性能" },
    title: {
      id: "Kenapa website lambat, dan cara memperbaikinya",
      en: "Why websites are slow, and how to fix it",
      zh: "网站为什么慢，以及如何优化",
    },
    subtitle: {
      id: "Gambar terlalu besar, skrip berlebihan, dan hosting yang tidak sesuai kebutuhan.",
      en: "Oversized images, excessive scripts, and hosting that doesn't fit your needs.",
      zh: "图片过大、脚本过多，以及与需求不匹配的主机。",
    },
    intro: {
      id: ["Website yang lambat membuat pengunjung pergi sebelum sempat membaca. Tiga penyebab di bawah ini paling sering kami temui."],
      en: ["A slow website makes visitors leave before they can read anything. These are the three causes we see most often."],
      zh: ["网站太慢会让访客还没来得及阅读就离开。以下三个原因是我们最常遇到的。"],
    },
    sections: [
      {
        id: "gambar",
        title: { id: "Gambar yang terlalu besar", en: "Oversized images", zh: "图片过大" },
        paragraphs: {
          id: ["Kompres gambar dan pakai format modern seperti WebP agar halaman jauh lebih ringan."],
          en: ["Compress images and use modern formats like WebP to make pages much lighter."],
          zh: ["压缩图片并使用 WebP 等现代格式，页面会轻得多。"],
        },
      },
      {
        id: "skrip",
        title: { id: "Skrip yang tidak perlu", en: "Unnecessary scripts", zh: "不必要的脚本" },
        paragraphs: {
          id: ["Setiap plugin dan widget menambah beban. Hapus yang tidak benar-benar dipakai."],
          en: ["Every plugin and widget adds weight. Remove the ones you don't really use."],
          zh: ["每个插件和组件都会增加负担。请删除不真正使用的部分。"],
        },
      },
      {
        id: "hosting",
        title: { id: "Hosting", en: "Hosting", zh: "主机" },
        paragraphs: {
          id: ["Server yang terlalu kecil akan terasa saat pengunjung ramai. Pilih paket sesuai lalu lintas yang diharapkan."],
          en: ["An undersized server shows its limits when traffic spikes. Choose a plan that matches expected traffic."],
          zh: ["配置过小的服务器会在访问量高峰时暴露问题。请根据预期流量选择合适的套餐。"],
        },
      },
    ],
  },
  {
    slug: "email-domain-dengan-google-workspace",
    date: "18/09/26",
    cover: "linear-gradient(135deg,#8a8a8a 0%,#555555 55%,#262626 100%)",
    image: img("email-domain.jpeg"),
    imageFit: "contain", // <- foto tampil utuh, tidak terpotong
    inlineImage: img("email-domain.jpeg"),
    tag: { id: "WORKSPACE", en: "WORKSPACE", zh: "WORKSPACE" },
    title: {
      id: "Email domain sendiri dengan Google Workspace",
      en: "Your own email domain with Google Workspace",
      zh: "用 Google Workspace 启用自有域名邮箱",
    },
    subtitle: {
      id: "Alamat email dengan nama perusahaan membuat bisnis terlihat lebih profesional dan lebih mudah dipercaya.",
      en: "An email address with your company name makes a business look more professional and easier to trust.",
      zh: "带有公司名称的邮箱地址，会让企业显得更专业，也更值得信赖。",
    },
    intro: {
      id: ["Email dengan domain sendiri adalah salah satu langkah kecil yang berdampak besar pada kepercayaan klien."],
      en: ["Email on your own domain is one small step with a big impact on client trust."],
      zh: ["使用自有域名的邮箱，是对客户信任影响很大的一小步。"],
    },
    sections: [
      {
        id: "kenapa",
        title: { id: "Kenapa perlu", en: "Why you need it", zh: "为什么需要" },
        paragraphs: {
          id: ["Email dari domain perusahaan lebih jarang masuk spam dan lebih mudah diingat."],
          en: ["Email from a company domain lands in spam less often and is easier to remember."],
          zh: ["公司域名的邮件更少进入垃圾邮箱，也更容易记住。"],
        },
      },
      {
        id: "persiapan",
        title: { id: "Yang perlu disiapkan", en: "What to prepare", zh: "需要准备什么" },
        paragraphs: {
          id: ["Siapkan domain, daftar alamat email yang dibutuhkan, dan pembagian akses untuk tiap anggota tim."],
          en: ["Prepare your domain, the list of email addresses you need, and access levels for each team member."],
          zh: ["准备好域名、所需的邮箱地址列表，以及每位团队成员的访问权限。"],
        },
      },
    ],
  },
];

/* ---------------- Potongan kecil ---------------- */

const NOSCROLL_CSS = `.blog-noscroll{scrollbar-width:none;-ms-overflow-style:none}.blog-noscroll::-webkit-scrollbar{display:none}`;

// true  = titik-titik halus (halftone) tetap tampil di atas foto
// false = foto tampil polos tanpa titik-titik
const DOTS_ON_PHOTO = true;

// Foto (kalau ada) + gradasi cadangan di belakangnya: kalau file foto belum ada / gagal dimuat,
// yang tampil otomatis gradasi. Titik-titik halus (halftone) ada di atasnya.
// fit="cover"   -> foto memenuhi kotak (tepi bisa terpotong)
// fit="contain" -> foto tampil utuh di tengah kotak dengan latar putih (tanpa titik-titik)
function Cover({
  bg,
  image,
  fade = "135deg",
  fit = "cover",
}: {
  bg: string;
  image?: string;
  fade?: string;
  fit?: Fit;
}) {
  const mask = `linear-gradient(${fade}, #000 0%, transparent 72%)`;
  const isContain = !!image && fit === "contain";
  const background = image
    ? isContain
      ? `url(${image}) center / contain no-repeat, #ffffff`
      : `url(${image}) center / cover no-repeat, ${bg}`
    : bg;
  const showDots = image ? DOTS_ON_PHOTO && !isContain : true;
  return (
    <div className="absolute inset-0" style={{ background }}>
      {showDots && (
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.8) 1px, transparent 1.7px)",
            backgroundSize: "6px 6px",
            opacity: 0.5,
            WebkitMaskImage: mask,
            maskImage: mask,
          }}
        />
      )}
    </div>
  );
}

const PANEL = "bg-[#FAFAFA] border border-[#D9D9D9] shadow-[0_8px_24px_rgba(0,0,0,0.08)]";
const PANEL_R = "rounded-[clamp(32px,4vw,48px)]";

/* ================================================================== */
/*  DAFTAR                                                             */
/* ================================================================== */
function PostCard({ post, i }: { post: Post; i: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE, delay: 0.05 + i * 0.06 }}
    >
      <Link
        to={`/blog/${post.slug}`}
        className="group relative block aspect-square overflow-hidden rounded-[26px] shadow-[0_10px_28px_-14px_rgba(0,0,0,0.4)]"
      >
        <div className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]">
          <Cover bg={post.cover} image={post.image} fit={post.imageFit} />
        </div>
        <div
          className="absolute inset-x-0 bottom-0 h-[58%]"
          style={{ background: "linear-gradient(to top, rgba(20,20,20,0.7), rgba(20,20,20,0))" }}
        />
        <span
          className="absolute left-[16px] top-[16px] rounded-full border border-white/60 bg-white/70 px-3 py-[5px] font-mono text-[11px] uppercase tracking-wide backdrop-blur-md"
          style={{ color: INK }}
        >
          {post.tag}
        </span>
        <p className="absolute bottom-[18px] left-[18px] right-[66px] text-[13px] leading-snug text-white">
          {post.title}
        </p>
        <span className="absolute bottom-[14px] right-[14px] flex h-[40px] w-[40px] items-center justify-center rounded-full border border-white/40 bg-white/25 backdrop-blur-md">
          <DotArrow size={28} />
        </span>
      </Link>
    </motion.div>
  );
}

function BlogList({ posts, lang }: { posts: Post[]; lang: Lang }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: EASE }}
      className={`mx-auto w-[min(92vw,640px)] p-[clamp(14px,2vw,22px)] ${PANEL} ${PANEL_R}`}
    >
      {posts.length > 0 ? (
        <div className="grid grid-cols-2 gap-[clamp(10px,1.6vw,20px)]">
          {posts.map((p, i) => (
            <PostCard key={p.slug} post={p} i={i} />
          ))}
        </div>
      ) : (
        <p className="py-16 text-center text-[14px]" style={{ color: INK }}>
          {tr("empty", lang)}
        </p>
      )}
    </motion.section>
  );
}

/* ================================================================== */
/*  DETAIL ARTIKEL                                                     */
/* ================================================================== */
function BlogPost({ post, posts, lang }: { post: Post; posts: Post[]; lang: Lang }) {
  const [active, setActive] = useState(0);
  const sectionRefs = useRef<(HTMLElement | null)[]>([]);
  const carRef = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  // daftar isi: bagian yang sedang dibaca = yang ujung atasnya sudah lewat 35% layar
  useEffect(() => {
    const onScroll = () => {
      const line = window.innerHeight * 0.35;
      let idx = 0;
      sectionRefs.current.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top <= line) idx = i;
      });
      setActive(idx);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [post.slug]);

  const updateEdge = () => {
    const el = carRef.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
  };
  useEffect(updateEdge, [post.slug]);

  const slide = (dir: 1 | -1) => carRef.current?.scrollBy({ left: dir * 350, behavior: "smooth" });
  const related = posts.filter((p) => p.slug !== post.slug);

  const pad = "px-[clamp(20px,3.8vw,49px)]";
  const bodyText = "mb-[14px] text-[15px] font-light leading-[1.62]";
  const bodyColor = { color: "rgba(38,38,38,0.84)" } as const;

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: EASE }}
      className={`mx-auto w-[min(92vw,915px)] ${PANEL} ${PANEL_R}`}
    >
      {/* Judul */}
      <div className={`${pad} pt-[clamp(28px,4vw,56px)]`}>
        <p className="flex items-center gap-2 font-mono text-[12px] uppercase tracking-wide" style={{ color: INK }}>
          <span className="inline-block h-[6px] w-[6px]" style={{ background: INK }} />
          {post.tag}
          <span>•</span>
          {post.date}
        </p>
        <h1
          className="mt-[18px] font-light leading-[1.05] tracking-[-0.01em]"
          style={{ color: INK, fontSize: "clamp(32px,4vw,52px)" }}
        >
          {post.title}
        </h1>
        <p
          className="mt-[clamp(18px,2.4vw,30px)] max-w-[800px] font-light leading-[1.3]"
          style={{ color: INK, fontSize: "clamp(17px,1.9vw,24px)" }}
        >
          {post.subtitle}
        </p>

        {/* Gambar utama (post.image) */}
        <div className="relative mt-[clamp(24px,3.4vw,44px)] aspect-[1.62] overflow-hidden rounded-[clamp(24px,3.2vw,40px)]">
          <Cover bg={post.cover} image={post.image} fit={post.imageFit} fade="200deg" />
        </div>
      </div>

      {/* Daftar isi + isi artikel */}
      <div
        className={`${pad} grid items-start gap-x-[34px] gap-y-8 pt-[clamp(32px,5vw,64px)] md:grid-cols-[205px_minmax(0,520px)]`}
      >
        <nav className="hidden md:sticky md:top-[132px] md:block" aria-label={tr("toc", lang)}>
          <ul className="border-l" style={{ borderColor: "rgba(38,38,38,0.22)" }}>
            {post.sections.map((s, i) => (
              <li key={s.id} className="relative">
                {i === active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-[-2.5px] top-[17px] h-[5px] w-[5px] rounded-full"
                    style={{ background: INK }}
                  />
                )}
                <button
                  type="button"
                  onClick={() =>
                    sectionRefs.current[i]?.scrollIntoView({ behavior: "smooth", block: "start" })
                  }
                  className="w-full cursor-pointer py-[9px] pl-[10px] text-left text-[12.5px] font-light leading-[1.25] transition-colors duration-300"
                  style={{ color: i === active ? INK : "rgba(38,38,38,0.5)" }}
                >
                  {s.title}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          {post.intro.map((t, i) => (
            <p key={i} className={bodyText} style={bodyColor}>
              {t}
            </p>
          ))}

          {/* Gambar di tengah artikel (post.inlineImage) */}
          <div className="relative mb-2 mt-8 aspect-[1.7] overflow-hidden rounded-[26px]">
            <Cover
              bg="linear-gradient(150deg,#ffffff 0%,#f0f0f0 55%,#e0e0e0 100%)"
              image={post.inlineImage}
              fit={post.inlineFit}
              fade="160deg"
            />
          </div>

          {post.sections.map((s, i) => (
            <section
              key={s.id}
              id={s.id}
              ref={(el) => {
                sectionRefs.current[i] = el;
              }}
              className="scroll-mt-[120px]"
            >
              <h2
                className="mb-4 mt-[clamp(36px,5vw,56px)] font-light leading-[1.12]"
                style={{ color: INK, fontSize: "clamp(22px,2.2vw,29px)" }}
              >
                {s.title}
              </h2>
              {s.paragraphs.map((t, k) => (
                <p key={k} className={bodyText} style={bodyColor}>
                  {t}
                </p>
              ))}
            </section>
          ))}

          {post.footnote && (
            <div className="mt-10 border-t pt-4" style={{ borderColor: "rgba(38,38,38,0.45)" }}>
              <p className="text-[13.5px] font-light leading-[1.45]" style={bodyColor}>
                <sup className="mr-1">1</sup>
                {post.footnote}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Dive Deeper */}
      <div className="pb-[clamp(36px,5vw,60px)] pl-[27px] pt-[clamp(64px,9vw,112px)]">
        <div className="flex items-center justify-between pr-[27px]">
          <h3 className="font-light leading-none" style={{ color: INK, fontSize: "clamp(28px,3.2vw,40px)" }}>
            {tr("diveDeeper", lang)}
          </h3>
          <div className="flex gap-[12px]">
            {([-1, 1] as const).map((d) => {
              const disabled = d === -1 ? edge.start : edge.end;
              return (
                <LiquidGlass
                  key={d}
                  as="button"
                  type="button"
                  isLight
                  onClick={() => slide(d)}
                  aria-label={d === -1 ? tr("prev", lang) : tr("next", lang)}
                  className="group flex h-[50px] w-[50px] cursor-pointer items-center justify-center rounded-full transition-opacity duration-300"
                  style={{ opacity: disabled ? 0.45 : 1 }}
                >
                  <span className="flex" style={{ transform: d === -1 ? "rotate(180deg)" : undefined }}>
                    <DotArrow size={30} isLight />
                  </span>
                </LiquidGlass>
              );
            })}
          </div>
        </div>

        <div
          ref={carRef}
          onScroll={updateEdge}
          className="blog-noscroll mt-[clamp(28px,3.4vw,44px)] flex snap-x gap-[clamp(28px,4.6vw,58px)] overflow-x-auto"
        >
          {related.map((p) => (
            <Link key={p.slug} to={`/blog/${p.slug}`} className="group block w-[292px] shrink-0 snap-start">
              {/* Gambar carousel (p.image, dipotong tengah jadi bentuk pil) */}
              <div className="relative h-[100px] overflow-hidden rounded-full">
                <div className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]">
                  <Cover bg={p.cover} image={p.image} fit={p.imageFit} />
                </div>
              </div>
              <p
                className="mt-[22px] font-mono text-[12px] uppercase leading-snug tracking-wide"
                style={{ color: INK }}
              >
                {p.title}
              </p>
              <span className="mt-[10px] block h-[6px] w-[6px]" style={{ background: INK }} />
              <p className="mt-[12px] text-[13px] font-light leading-[1.4]" style={{ color: "rgba(38,38,38,0.8)" }}>
                {p.subtitle}
              </p>
            </Link>
          ))}
          <span className="w-[1px] shrink-0" aria-hidden="true" />
        </div>
      </div>
    </motion.article>
  );
}

/* ================================================================== */
/*  HALAMAN                                                            */
/* ================================================================== */
export default function BlogPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { i18n } = useTranslation();
  const lang = pickLang(i18n.language);

  // Semua artikel dalam bahasa yang sedang dipilih
  const posts = useMemo(() => POSTS.map((p) => localize(p, lang)), [lang]);
  const post = slug ? posts.find((p) => p.slug === slug) : undefined;
  const isDetail = !!slug;

  // Font Open Sans (sama seperti Home.tsx)
  useEffect(() => {
    const id = "font-open-sans";
    if (!document.getElementById(id)) {
      const link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href = "https://fonts.googleapis.com/css2?family=Open+Sans:wght@300;400;600;700&display=swap";
      document.head.appendChild(link);
    }
  }, []);

  useEffect(() => {
    document.title = post ? `${post.title} | Creativa Laboratorium` : "Blog | Creativa Laboratorium";
  }, [post]);

  // Back: kembali ke halaman sebelumnya; kalau halaman ini dibuka langsung, ke daftar blog
  const goBack = () => (location.key !== "default" ? navigate(-1) : navigate("/blog"));

  return (
    <div
      data-nav-theme="light"
      className="min-h-screen overflow-x-clip"
      style={{
        background: PAGE_BG,
        // Open Sans tidak punya huruf Mandarin, jadi disiapkan font cadangan
        fontFamily: "'Open Sans', 'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif",
      }}
    >
      <style>{NOSCROLL_CSS}</style>
      <Header />

      {/* Tombol Back (tetap di kiri layar saat scroll, seperti contoh) */}
      {isDetail && (
        <div className="relative z-30 mx-auto w-[min(92vw,915px)] pt-[88px] lg:pt-0">
          <LiquidGlass
            as="button"
            type="button"
            isLight
            onClick={goBack}
            className="group flex h-[40px] cursor-pointer items-center gap-2 rounded-full pl-3 pr-4 text-[14px] lg:fixed lg:left-[clamp(12px,2.1vw,28px)] lg:top-[136px]"
            style={{ color: INK }}
          >
            <span className="flex rotate-180">
              <DotArrow size={24} isLight />
            </span>
            {tr("back", lang)}
          </LiquidGlass>
        </div>
      )}

      <main className={`relative pb-24 ${isDetail ? "pt-4 lg:pt-[112px]" : "pt-[112px] lg:pt-[136px]"}`}>
        {!isDetail && <BlogList posts={posts} lang={lang} />}
        {isDetail && post && <BlogPost key={post.slug} post={post} posts={posts} lang={lang} />}
        {isDetail && !post && (
          <div className={`mx-auto w-[min(92vw,640px)] p-10 text-center ${PANEL} ${PANEL_R}`} style={{ color: INK }}>
            <p className="text-[18px] font-light">{tr("notFound", lang)}</p>
            <Link to="/blog" className="mt-4 inline-block text-[14px] underline underline-offset-4">
              {tr("backToBlog", lang)}
            </Link>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}