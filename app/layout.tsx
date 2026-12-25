import type { Metadata } from "next";
import { Bricolage_Grotesque, DM_Sans } from "next/font/google";
import "./anugerah.css";
import { Providers } from "@/components/providers";

const fontJudul = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-judul",
});

const fontBody = DM_Sans({
  subsets: ["latin"],
  variable: "--font-body",
});

export const metadata: Metadata = {
  title: "Anugerah Digital — Katalog Produk Digital Siap Pakai",
  description:
    "Anugerah Digital: toko produk digital praktis berupa e-book, template Canva, Google Sheets, dan rekaman workshop. Bayar sekali, akses Google Drive terbuka otomatis.",
  icons: {
    icon: "/icon.png",
    apple: "/apple-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${fontJudul.variable} ${fontBody.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen antialiased selection:bg-[var(--kuning)] selection:text-[#1c1a14]">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
