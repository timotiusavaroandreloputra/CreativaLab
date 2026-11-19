import { useEffect } from "react";

/**
 * Hook untuk mengatur Document Title secara dinamis.
 * Otomatis menambahkan " @CreativaLab" di belakang judul halaman.
 */
export default function useDocumentTitle(title: string) {
  useEffect(() => {
    // Mengecek apakah judul sudah mengandung "@" untuk menghindari duplikasi
    if (title.includes("@")) {
      document.title = title;
    } else {
      document.title = `${title} @CreativaLab`;
    }
  }, [title]);
}