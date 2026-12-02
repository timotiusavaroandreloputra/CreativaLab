import i18n from "i18next";
import { initReactI18next } from "react-i18next";

const SUPPORTED = ["id", "en", "zh"];
const saved = localStorage.getItem("i18nextLng");
const initialLang = saved && SUPPORTED.includes(saved) ? saved : "id";

i18n.use(initReactI18next).init({
  lng: initialLang,
  fallbackLng: "id",
  supportedLngs: SUPPORTED,
  interpolation: { escapeValue: false },
  resources: {
    id: {
      translation: {
        nav: {
          about: "Tentang",
          explore: "Explore",
          portfolio: "Portofolio",
        },
        home: {
          title: "Jasa Pembuatan Website, Web Design, Asia",
          clientsLead: "Jasa Pembuatan Website yang dipercaya",
          clientsStrong: "RIBUAN KLIEN AKTIF",
          clientsTail: "di Asia Pasifik",
          clientsDesc: "Pelajari mengapa design website yang BERNILAI BISNIS itu penting, dan bagaimana sebuah perusahaan jasa website design membuat website yang BERNILAI BISNIS.",
          pkgHeading: "Apapun pilihanmu <em>semua bisa diupgrade</em>.<br/>Tentukan pilihanmu sekarang!",
          pkgDesc: "Tersedia beragam paket pembuatan website yang dapat disesuaikan dengan kebutuhanmu.<br/> Tanpa harus merekrut <b>desainer & programer berkualitas</b> <s>yang mahal</s>.",
          googleFrom: "Gratis 1 email profesional dari",
          pkg: {
            company: {
              title: "Company Profile",
              body: "Di era digital <b>memiliki website se-penting reputasi</b> memiliki kantor, toko atau nomor kontak. Hasil survei Google 7 dari 10 konsumen menemukan produk melalui website. Apa lagi yang kamu tunggu? Ada <b>3,5 miliar konsumen menunggumu di Google setiap harinya</b>.",
              cta: "buat web perusahaan-ku sekarang",
            },
            ecommerce: {
              title: "E-Commerce",
              body: "Banyak pemilik bisnis mencari cara bagaimana menaikkan omsetnya 2x lipat setiap tahunnya. Kajian Google dari Ecommerce Europe, menyatakan bahwa <b>cara pertama melipatgandakan pendapatan</b> adalah dengan <b>memiliki toko online</b>.",
              cta: "buat web toko online-ku sekarang",
            },
            marketplace: {
              title: "Marketplace",
              body: "Ciptakan pasar yang lebih besar dengan cara bekerja bersama pebisnis lain dalam lingkup satu kota untuk menjual berbagai macam kategori produk dalam 1 platform website. Berdasarkan Coresight Research, <b>pendapatan situs marketplace pada Tahun 2022 akan bertumbuh hingga 2x lipat</b>.",
              cta: "buat web mall online-ku sekarang",
            },
          },
          custom: {
            title: "Custom",
            body: "Belum menemukan paket layanan yang sesuai dengan kebutuhanmu? <b>Perlu jasa pembuatan website dengan layanan khusus?</b> Website dengan kebutuhan khusus, membutuhkan penanganan khusus. Hubungi tim kami yang akan membantumu dan merencanakan apa yang kamu butuhkan, untuk membuat website yang ideal dengan tujuan bisnismu.",
          },
          form: {
            name: "Nama Lengkap :",
            email: "Email :",
            emailPh: "alamat e-mail bisnis",
            phone: "Nomor handphone (WhatsApp) :",
            company: "Nama Perusahaan/Bisnis :",
            companyPh: "PT. .....",
            position: "Jabatan :",
            positionPh: "Owner, Direktur, Manager, IT, dll....",
            hasSite: "Sudah Ada Website",
            yes: "Sudah",
            no: "Belum",
            siteUrl: "Alamat Website :",
            problemHas: "Apa Masalah Websitemu? :",
            problemNone: "Website seperti apa yang kamu butuhkan? :",
            problemHasPh: "Kami membutuhkan bantuan dalam...",
            problemNonePh: "Kami ingin membuat website untuk...",
            errWebsite: "Pilih apakah kamu sudah memiliki website.",
            submit: "HUBUNGI",
          },
        },
        sejarah: {
          docTitle: "",
          heroTitle: "Sejarah, Visi, Misi, dan Core Values Creativa Laboratorium",
          buildingAlt: "Gedung CreativaLab",
          historyTitle: "Sejarah",
          root: {
            title: "Akar Berdirinya Creativa Laboratorium",
            p1: "Creativa Laboratorium didirikan sebagai bentuk komitmen untuk menghadirkan solusi teknologi dan jasa pengembangan website yang inovatif, profesional, serta berdaya saing tinggi.",
            p2: "Berawal dari tim kreatif yang memiliki dedikasi tinggi di bidang teknologi informasi, Creativa Laboratorium terus berkembang melayani berbagai kebutuhan digitalisasi perusahaan dan organisasi dengan standar kualitas terbaik.",
          },
          journey: {
            title: "Perjalanan & Perkembangan",
            p1: "Setiap perjalanan memiliki cerita, dan pengembangan karya digital kami dimulai dari komitmen untuk memberikan layanan terbaik kepada setiap klien.",
            p2: "Hingga saat ini, Creativa Laboratorium terus bertransformasi menjadi mitra tepercaya dalam membangun ekosistem digital yang kuat, terintegrasi, dan berdampak luas.",
          },
          timelineTitle: "Jejak langkah kami",
          tl1: {
            date: "Juli 2025",
            text: "Awal terbentuknya Creativa Laboratorium.",
          },
          tl2: {
            date: "Sekarang",
            text: "Mengembangkan website dan sistem digital untuk bisnis dan organisasi.",
          },
          visionTitle: "Visi",
          visionText: "Menjadi penyedia jasa website terbaik di dunia",
          missionTitle: "Misi",
          missionAlt: "Misi {{n}}",
          m1: "Menghadirkan layanan pengembangan web yang berkualitas tinggi, aman, dan mudah digunakan.",
          m2: "Membangun komunikasi yang jujur, transparan, dan berorientasi pada kepuasan mitra kerja.",
          m3: "Terus berinovasi mengikuti perkembangan teknologi digital terkini.",
          m4: "Memperlengkapi tim dengan standar manajemen proyek yang profesional dan efisien.",
          coreTitle: "Core Values",
          coreText: "Integrity, Professionalism, Dedication",
        },
        privacy: {
          docTitle: "Kebijakan Privasi | CreativaLab",
          subtitle: "Kebijakan Privasi & Komitmen Layanan Digital",
          title: "KEBIJAKAN PRIVASI",
          p1: "Kebijakan Privasi ini mengatur tata cara Creativa Laboratorium dalam mengumpulkan, menggunakan, mengelola, dan melindungi informasi serta data pribadi klien yang mempercayakan pengembangan proyek digital dan pembuatan website kepada kami.",
          p2: "Dengan mengakses platform kami atau menggunakan layanan jasa kami, Anda menyetujui praktik privasi yang dijelaskan dalam dokumen ini.",
          sec1Title: "1. DEFINISI LINGKUP LAYANAN",
          sec1List: [
            "Informasi Pribadi: Data yang dapat mengidentifikasi klien, meliputi nama, alamat email, nomor WhatsApp, nama perusahaan, serta detail spesifikasi proyek yang diserahkan.",
            "Layanan: Jasa pembuatan company profile, e-commerce, marketplace, dan pengembangan sistem berbasis web yang disediakan oleh Creativa Laboratorium.",
            "Kami: Creativa Laboratorium selaku penyedia jasa agen pengembangan web.",
            "Anda: Klien atau pengguna yang memesan dan menggunakan jasa layanan kami."
          ],
          sec2Title: "2. PENGUMPULAN DATA",
          sec2Text: "Kami mengumpulkan data melalui formulir pemesanan, konsultasi proyek, dan komunikasi langsung (seperti email atau WhatsApp). Data ini digunakan semata-mata untuk keperluan penyusunan penawaran harga (quotation), proses development sistem, dan komunikasi pengerjaan proyek.",
          sec3Title: "3. PERLINDUNGAN & KERAHASIAAN DATA KLIEN (ETIKA BISNIS)",
          sec3Sub: "Sesuai dengan komitmen integritas layanan kami:",
          sec3List: [
            "Kami tidak akan pernah menjual, menyewakan, atau membocorkan database, aset desain, maupun kredensial server milik klien kepada pihak ketiga mana pun.",
            "Seluruh source code dan hak kekayaan intelektual dari website yang dikembangkan sepenuhnya menjadi hak milik klien setelah pelunasan proyek diselesaikan.",
            "Kami menerapkan enkripsi standar dan pengamanan data untuk mencegah akses tidak sah terhadap informasi proyek Anda."
          ],
          sec4Title: "4. TRANSPARANSI BIAYA & PEMBAYARAN",
          sec4Text: "Semua rincian biaya paket dijelaskan secara terbuka di awal sebelum kontrak disepakati. Tidak ada biaya tersembunyi (hidden fees) terkait infrastruktur dasar yang kami tentukan.",
          sec5Title: "5. HUBUNGI KAMI",
          sec5Text: "Jika Anda memiliki pertanyaan seputar kebijakan privasi atau penanganan data proyek Anda, silakan hubungi tim dukungan kami melalui kontak resmi yang tertera di platform Creativa Laboratorium.",
          updated: "Terakhir diperbarui: Oktober 2026 — Creativa Laboratorium."
        },
        header: { openMenu: "Buka menu", closeMenu: "Tutup menu", logoAlt: "Logo CreativaLab" },
        testimonials: {
          title1: "Internet sudah bicara",
          title2: "(dan menyukai CreativaLab)",
          prev: "Testimoni sebelumnya",
          next: "Testimoni berikutnya",
          t1: "Kolaborasi pengembangan platform web resmi dan Church Management System (CMS) terintegrasi bersama Creativa Laboratorium untuk mendukung pengelolaan data jemaat, jadwal pelayanan, serta administrasi operasional gereja secara terpusat.",
          t2: "Entitas e-sports kompetitif yang beroperasi dengan pendekatan taktis dan manajemen talenta terstruktur. Teruji di skena kompetitif nasional dengan torehan prestasi sebagai Runner-up pada ajang CBN Championship Series Season 6 Jakarta.",
          t3: "Tulis testimoni klien ketiga di sini. Boleh ditambah kartu lagi lewat array ini.",
        },
      },
    },
    en: {
      translation: {
        nav: {
          about: "About",
          explore: "Explore",
          portfolio: "Portfolio",
        },
        home: {
          title: "Website Development Services, Web Design, Asia",
          clientsLead: "Website development services trusted by",
          clientsStrong: "THOUSANDS OF ACTIVE CLIENTS",
          clientsTail: "across Asia Pacific",
          clientsDesc: "Learn why business-valuable website design matters, and how a website design company builds websites that deliver real BUSINESS VALUE.",
          pkgHeading: "Whatever you choose, <em>everything can be upgraded</em>.<br/>Make your choice now!",
          pkgDesc: "A variety of website packages that can be tailored to your needs.<br/> No need to hire <b>quality designers & programmers</b> <s>at a high cost</s>.",
          googleFrom: "Free 1 professional email from",
          pkg: {
            company: {
              title: "Company Profile",
              body: "In the digital era, <b>having a website is as important as the reputation</b> of having an office, a store, or a contact number. According to a Google survey, 7 out of 10 consumers discover products through websites. What are you waiting for? There are <b>3.5 billion consumers waiting for you on Google every day</b>.",
              cta: "build my company website now",
            },
            ecommerce: {
              title: "E-Commerce",
              body: "Many business owners look for ways to double their revenue every year. A Google study from Ecommerce Europe states that the <b>first way to multiply revenue</b> is to <b>have an online store</b>.",
              cta: "build my online store now",
            },
            marketplace: {
              title: "Marketplace",
              body: "Create a bigger market by working with other businesses in your city to sell various product categories on one website platform. According to Coresight Research, <b>marketplace site revenue in 2022 will grow up to 2x</b>.",
              cta: "build my online mall now",
            },
          },
          custom: {
            title: "Custom",
            body: "Haven't found a package that fits your needs? <b>Need website development with special services?</b> Websites with special requirements need special handling. Contact our team, who will help you plan what you need to build a website that fits your business goals.",
          },
          form: {
            name: "Full Name :",
            email: "Email :",
            emailPh: "business email address",
            phone: "Mobile number (WhatsApp) :",
            company: "Company/Business Name :",
            companyPh: "Company Ltd. .....",
            position: "Position :",
            positionPh: "Owner, Director, Manager, IT, etc....",
            hasSite: "Already Have a Website",
            yes: "Yes",
            no: "Not yet",
            siteUrl: "Website address :",
            problemHas: "What is the problem with your website? :",
            problemNone: "What kind of website do you need? :",
            problemHasPh: "We need help with...",
            problemNonePh: "We want to build a website for...",
            errWebsite: "Please choose whether you already have a website.",
            submit: "CONTACT US",
          },
        },
        sejarah: {
          docTitle: "History, Vision & Mission | CreativaLab",
          heroTitle: "History, Vision, Mission, and Core Values of Creativa Laboratorium",
          buildingAlt: "CreativaLab building",
          historyTitle: "History",
          root: {
            title: "The Roots of Creativa Laboratorium",
            p1: "Creativa Laboratorium was founded as a commitment to deliver innovative, professional, and highly competitive technology solutions and website development services.",
            p2: "Starting as a creative team with strong dedication in information technology, Creativa Laboratorium continues to grow, serving the digitalization needs of companies and organizations with the highest quality standards.",
          },
          journey: {
            title: "Journey & Growth",
            p1: "Every journey has a story, and the development of our digital work began with a commitment to provide the best service to every client.",
            p2: "To this day, Creativa Laboratorium continues to transform into a trusted partner in building a strong, integrated, and far-reaching digital ecosystem.",
          },
          timelineTitle: "Our journey",
          tl1: {
            date: "July 2025",
            text: "The Creativa Laboratorium team came together.",
          },
          tl2: {
            date: "Today",
            text: "Building websites and digital systems for businesses and organizations.",
          },
          visionTitle: "Vision",
          visionText: "To become the best website service provider in the world",
          missionTitle: "Mission",
          missionAlt: "Mission {{n}}",
          m1: "Delivering high-quality, secure, and easy-to-use web development services.",
          m2: "Building honest, transparent communication focused on partner satisfaction.",
          m3: "Continuously innovating in line with the latest digital technology developments.",
          m4: "Equipping the team with professional and efficient project management standards.",
          coreTitle: "Core Values",
          coreText: "Integrity, Professionalism, Dedication",
        },
        privacy: {
          docTitle: "Privacy Policy | CreativaLab",
          subtitle: "Privacy Policy & Digital Service Commitment",
          title: "PRIVACY POLICY",
          p1: "This Privacy Policy governs the manner in which Creativa Laboratorium collects, uses, manages, and protects the information and personal data of clients who entrust digital project development and website creation to us.",
          p2: "By accessing our platform or using our services, you agree to the privacy practices described in this document.",
          sec1Title: "1. SCOPE & DEFINITIONS",
          sec1List: [
            "Personal Information: Data that can identify a client, including name, email address, WhatsApp number, company name, and submitted project specification details.",
            "Services: Company profile, e-commerce, marketplace development, and web-based system creation provided by Creativa Laboratorium.",
            "We/Us: Creativa Laboratorium as the web development agency service provider.",
            "You: The client or user ordering and using our services."
          ],
          sec2Title: "2. DATA COLLECTION",
          sec2Text: "We collect data through order forms, project consultations, and direct communication (such as email or WhatsApp). This data is used solely for drafting price quotations, system development processes, and project communication.",
          sec3Title: "3. CLIENT DATA PROTECTION & CONFIDENTIALITY (BUSINESS ETHICS)",
          sec3Sub: "In accordance with our service integrity commitment:",
          sec3List: [
            "We will never sell, rent, or leak client databases, design assets, or server credentials to any third party.",
            "All source code and intellectual property rights of the developed website fully belong to the client after project full payment is completed.",
            "We implement standard encryption and data security measures to prevent unauthorized access to your project information."
          ],
          sec4Title: "4. FEE & PAYMENT TRANSPARENCY",
          sec4Text: "All package cost details are explained transparently upfront before the contract is agreed upon. There are no hidden fees regarding the fundamental infrastructure we specify.",
          sec5Title: "5. CONTACT US",
          sec5Text: "If you have any questions regarding our privacy policy or your project data handling, please contact our support team through the official contacts listed on the Creativa Laboratorium platform.",
          updated: "Last updated: October 2026 — Creativa Laboratorium."
        },
        header: { openMenu: "Open menu", closeMenu: "Close menu", logoAlt: "CreativaLab logo" },
        testimonials: {
          title1: "The internet has spoken",
          title2: "(and it likes CreativaLab)",
          prev: "Previous testimonial",
          next: "Next testimonial",
          t1: "CreativaLab's website development service was incredibly fast. The support team was cooperative and responsive.",
          t2: "Write the second client testimonial here. Describe the results and impression of the team.",
          t3: "Write the third client testimonial here. More cards can be added through this array.",
        },
      },
    },
    zh: {
      translation: {
        nav: {
          about: "关于我们",
          explore: "探索",
          portfolio: "作品集",
        },
        home: {
          title: "网站开发服务、网页设计、亚洲",
          clientsLead: "深受信赖的网站开发服务",
          clientsStrong: "数千位活跃客户",
          clientsTail: "遍布亚太地区",
          clientsDesc: "了解为什么具有商业价值的网站设计如此重要，以及网站设计公司如何打造真正具有商业价值的网站。",
          pkgHeading: "无论您选择什么，<em>一切都可以升级</em>。<br/>现在就做出您的选择！",
          pkgDesc: "提供多种网站套餐，可根据您的需求定制。<br/>无需聘请<s>昂贵的</s><b>优秀设计师和程序员</b>。",
          googleFrom: "免费赠送 1 个专业邮箱，来自",
          pkg: {
            company: {
              title: "公司网站",
              body: "在数字时代，<b>拥有网站与拥有办公室、店铺或联系电话一样重要</b>。谷歌调查显示，10 位消费者中有 7 位通过网站发现产品。还在等什么？每天有 <b>35 亿消费者在谷歌上等着您</b>。",
              cta: "立即建立我的公司网站",
            },
            ecommerce: {
              title: "电子商务",
              body: "许多企业主都在寻找每年将营业额翻倍的方法。欧洲电子商务协会的谷歌研究指出，<b>实现收入倍增的首要方法</b>就是<b>拥有网上商店</b>。",
              cta: "立即建立我的网上商店",
            },
            marketplace: {
              title: "市场平台",
              body: "与同城的其他商家合作，在同一个网站平台上销售各类商品，打造更大的市场。根据 Coresight Research 的数据，<b>2022 年市场平台网站的收入将增长至两倍</b>。",
              cta: "立即建立我的线上商城",
            },
          },
          custom: {
            title: "定制",
            body: "没有找到适合您需求的套餐？<b>需要特殊服务的网站开发？</b>特殊需求的网站需要特别的处理。请联系我们的团队，我们将协助您规划所需，打造符合您业务目标的理想网站。",
          },
          form: {
            name: "姓名：",
            email: "电子邮箱：",
            emailPh: "企业邮箱地址",
            phone: "手机号码（WhatsApp）：",
            company: "公司/企业名称：",
            companyPh: "××有限公司",
            position: "职位：",
            positionPh: "所有者、总监、经理、IT 等……",
            hasSite: "是否已有网站",
            yes: "已有",
            no: "没有",
            siteUrl: "网站地址：",
            problemHas: "您的网站遇到什么问题？：",
            problemNone: "您需要什么样的网站？：",
            problemHasPh: "我们需要以下方面的帮助……",
            problemNonePh: "我们想建立一个用于……的网站",
            errWebsite: "请选择您是否已有网站。",
            submit: "联系我们",
          },
        },
        sejarah: {
          docTitle: "历史、愿景与使命 | CreativaLab",
          heroTitle: "Creativa Laboratorium 的历史、愿景、使命与核心价值观",
          buildingAlt: "CreativaLab 大楼",
          historyTitle: "历史",
          root: {
            title: "Creativa Laboratorium 的创立渊源",
            p1: "Creativa Laboratorium 的创立，源于我们提供创新、专业且极具竞争力的技术解决方案和网站开发服务的承诺。",
            p2: "我们从一支在信息技术领域高度敬业的创意团队起步，持续成长，以最高品质标准服务各类企业和组织的数字化需求。",
          },
          journey: {
            title: "发展历程",
            p1: "每段旅程都有自己的故事，我们数字作品的开发始于对每位客户提供最佳服务的承诺。",
            p2: "至今，Creativa Laboratorium 不断转型，成为构建强大、整合且影响深远的数字生态系统的可靠伙伴。",
          },
          timelineTitle: "我们的历程",
          tl1: {
            date: "2025年7月",
            text: "Creativa Laboratorium 团队成立。",
          },
          tl2: {
            date: "现在",
            text: "为企业和组织开发网站与数字系统。",
          },
          visionTitle: "愿景",
          visionText: "成为世界一流的网站服务提供商",
          missionTitle: "使命",
          missionAlt: "使命 {{n}}",
          m1: "提供高品质、安全且易于使用的网站开发服务。",
          m2: "建立诚实、透明并以合作伙伴满意度为导向的沟通。",
          m3: "紧跟最新数字技术发展，不断创新。",
          m4: "为团队配备专业且高效的项目管理标准。",
          coreTitle: "核心价值观",
          coreText: "正直、专业、奉献",
        },
        privacy: {
          docTitle: "隐私政策 | CreativaLab",
          subtitle: "隐私政策与数字服务承诺",
          title: "隐私政策",
          p1: "本隐私政策规定了 Creativa Laboratorium 在收集、使用、管理和保护委托我们进行数字项目开发和网站建设的客户的信息和个人数据方面的方式。",
          p2: "通过访问我们的平台或使用我们的服务，您同意本文件中描述的隐私惯例。",
          sec1Title: "1. 服务范围与定义",
          sec1List: [
            "个人信息：可识别客户身份的数据，包括姓名、电子邮箱、WhatsApp 号码、公司名称以及提交的项目规格详情。",
            "服务：由 Creativa Laboratorium 提供的主页定制、电子商务、市场平台开发和基于网络的系统创建。",
            "我们：作为网页开发代理服务提供商的 Creativa Laboratorium。",
            "您：订购和使用我们服务的客户或用户。"
          ],
          sec2Title: "2. 数据收集",
          sec2Text: "我们通过订单表格、项目咨询和直接沟通（如电子邮件或 WhatsApp）收集数据。这些数据仅用于起草价格报价单、系统开发过程和项目沟通。",
          sec3Title: "3. 客户数据保护与保密（商业伦理）",
          sec3Sub: "根据我们的服务完整性承诺：",
          sec3List: [
            "我们绝不会向任何第三方出售、出租或泄露客户数据库、设计资产或服务器凭据。",
            "开发网站的所有源代码和知识产权在完成项目全款支付后完全归客户所有。",
            "我们实施标准加密和数据安全措施，以防止未经授权访问您的项目信息。"
          ],
          sec4Title: "4. 费用与支付透明度",
          sec4Text: "所有套餐费用明细在合同达成前均会透明解释。我们指定的基础设施不存在任何隐藏费用。",
          sec5Title: "5. 联系我们",
          sec5Text: "如果您对我们的隐私政策或项目数据处理有任何疑问，请通过 Creativa Laboratorium 平台上列出的官方联系方式联系我们的支持团队。",
          updated: "最后更新于：2026年10月 — Creativa Laboratorium。"
        },
        header: { openMenu: "打开菜单", closeMenu: "关闭菜单", logoAlt: "CreativaLab 标志" },
        testimonials: {
          title1: "互联网已经发声",
          title2: "（而且它喜欢 CreativaLab）",
          prev: "上一条评价",
          next: "下一条评价",
          t1: "CreativaLab 的网站制作服务速度非常快，支持团队配合度高且反应迅速。",
          t2: "在此填写第二位客户的评价，描述合作成果和对团队的印象。",
          t3: "在此填写第三位客户的评价，可通过此数组添加更多卡片。",
        },
      },
    },
  },
});

const apply = (lng: string) => {
  localStorage.setItem("i18nextLng", lng);
  document.documentElement.lang = lng === "zh" ? "zh-CN" : lng;
};
apply(i18n.language);
i18n.on("languageChanged", apply);

export default i18n;