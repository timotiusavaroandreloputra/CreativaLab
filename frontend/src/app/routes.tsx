import React, { useEffect } from "react";
import { createBrowserRouter, Outlet, ScrollRestoration } from "react-router";
import { useTranslation } from "react-i18next";
import Home from "./components/Home";
import PrivacyPolicy from "./components/PrivacyPolicy";
import Tentang from "./components/Tentang";
import HalamanSejarah from "./components/HalamanSejarah";
import Header from "./components/Header";
import Footer from "./components/Footer";
import KlienTestimoni from "./components/Klientestimoni";
import NotFound from "./components/NotFound";
import HargaWebsite from "./components/Hargawebsite";
import Karir from "./components/Karir";
import KarirSemua from "./components/Karirsemua";
import KarirDetail from "./components/KarirDetail";
import PilihPaket from "./components/PilihPaket";
import PageLoader from "./components/PageLoader";
import BlogPage from "./components/BlogPage";
import AdminPage from "./components/AdminPage";
import PesananPage from "./components/Pesananpage";

// Judul bawaan dari index.html (versi Indonesia), dipakai untuk Home bahasa Indonesia.
const DEFAULT_TITLE = typeof document !== "undefined" ? document.title : "CreativaLab";

// Judul tab untuk SEMUA halaman di bawah menu "Tentang" (Perusahaan, Karir, Klien & Testimoni).
// Nama submenu cukup muncul di URL, seperti Cleo (/company tapi judul tab "About Cleo").
const TENTANG_TITLE = { id: "Tentang", en: "About", zh: "关于我们" };

// Layout induk: reset scroll ke atas di setiap navigasi baru,
// pulihkan posisi saat back/forward, dan tetap menghormati hash (/#konsultasi).
function Root() {
  return (
    <>
      <Outlet />
      <ScrollRestoration />
      <PageLoader />
    </>
  );
}

// Judul tab browser per halaman, mengikuti bahasa: "<judul> @CreativaLab".
function PageTitle({
  titles,
  brand = true,
}: {
  titles: { id: string; en: string; zh: string };
  brand?: boolean;
}) {
  const { i18n } = useTranslation();
  const code = i18n.language?.split("-")[0];
  const lang = code === "en" || code === "zh" ? code : "id";
  const title = brand ? `${titles[lang]} CreativaLab` : titles[lang];

  useEffect(() => {
    const prev = document.title;
    document.title = title;
    const timers = [
      setTimeout(() => {
        document.title = title;
      }, 0),
      setTimeout(() => {
        document.title = title;
      }, 300),
    ];
    return () => {
      timers.forEach(clearTimeout);
      document.title = prev;
    };
  }, [title]);

  return null;
}

export const router = createBrowserRouter([
  {
    element: <Root />,
    children: [
      {
        path: "/",
        element: (
          <>
            <PageTitle
              brand={false}
              titles={{
                id: DEFAULT_TITLE,
                en: "Website Development Services, Web Design, World",
                zh: "网站开发服务,  网页设计, 世界",
              }}
            />
            <Home />
          </>
        ),
      },
      { path: "/blog", Component: BlogPage },
      { path: "/blog/:slug", Component: BlogPage },
      {
        path: "/privacy-policy",
        element: <PrivacyPolicy />,
      },
      { path: "/admin", Component: AdminPage },
      {
        path: "/tentang",
        element: (
          <>
            <PageTitle titles={TENTANG_TITLE} />
            <Tentang />
          </>
        ),
      },
      {
        path: "/pesanan/:id",
        element: (
          <>
            <PageTitle titles={{ id: "Status Pesanan", en: "Order Status", zh: "订单状态" }} />
            <Header />
            <main>
              <PesananPage />
            </main>
            <Footer />
          </>
        ),
      },
      {
        path: "/sejarah",
        element: (
          <>
            <PageTitle titles={TENTANG_TITLE} />
            <HalamanSejarah />
          </>
        ),
      },
      {
        path: "/pilih-paket",
        element: (
          <>
            <PageTitle titles={{ id: "Pilih Paket", en: "Choose a Package", zh: "选择套餐" }} />
            <Header />
            <main>
              <PilihPaket />
            </main>
            <Footer />
          </>
        ),
      },
      {
        path: "/klien",
        element: (
          <>
            <PageTitle titles={TENTANG_TITLE} />
            <Header />
            <main className="pt-[100px] lg:pt-[140px]">
              <KlienTestimoni />
            </main>
            <Footer />
          </>
        ),
      },
      {
        path: "/karir",
        element: (
          <>
            <PageTitle titles={TENTANG_TITLE} />
            <Header />
            <Karir />
            <Footer />
          </>
        ),
      },
      {
        path: "/karir/semua",
        element: (
          <>
            <PageTitle titles={TENTANG_TITLE} />
            <KarirSemua />
            <Footer />
          </>
        ),
      },
      {
        path: "/karir/:slug",
        element: (
          <>
            <PageTitle titles={TENTANG_TITLE} />
            <KarirDetail />
            <Footer />
          </>
        ),
      },
      {
        path: "/harga/company-profile",
        element: (
          <>
            <PageTitle titles={{ id: "Harga Website Company Profile", en: "Company Profile Website Pricing", zh: "企业官网价格" }} />
            <Header />
            <main>
              <HargaWebsite type="company-profile" />
            </main>
            <Footer />
          </>
        ),
      },
      {
        path: "/harga/e-commerce",
        element: (
          <>
            <PageTitle titles={{ id: "Harga Website E-Commerce", en: "E-Commerce Website Pricing", zh: "电商网站价格" }} />
            <Header />
            <main>
              <HargaWebsite type="e-commerce" />
            </main>
            <Footer />
          </>
        ),
      },
      {
        path: "/harga/marketplace",
        element: (
          <>
            <PageTitle titles={{ id: "Harga Website Marketplace", en: "Marketplace Website Pricing", zh: "电商平台网站价格" }} />
            <Header />
            <main>
              <HargaWebsite type="marketplace" />
            </main>
            <Footer />
          </>
        ),
      },
      {
        path: "*",
        element: <NotFound />,
      },
    ],
  },
]);