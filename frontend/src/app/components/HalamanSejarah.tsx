import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import Header from "./Header";
import HeroSejarah from "./HeroSejarah";
import SejarahVisiMisi from "./SejarahVisiMisi";
import Footer from "./Footer";

export default function HalamanSejarah() {
  const { t, i18n } = useTranslation();

  // Judul tab ikut bahasa
  useEffect(() => {
    document.title = t("sejarah.docTitle");
  }, [t, i18n.language]);

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans">
      <Header />
      <HeroSejarah />

      <main className="flex-1 w-full">
        <SejarahVisiMisi />
      </main>

      <Footer />
    </div>
  );
}