import type { Metadata, Viewport } from "next";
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

export const viewport: Viewport = {
  themeColor: "#1d4a37",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "Anugerah Digital — Katalog Produk Digital Siap Pakai",
  description:
    "Anugerah Digital: toko produk digital praktis berupa e-book, template Canva, Google Sheets, dan rekaman workshop. Bayar sekali, akses Google Drive terbuka otomatis.",
  applicationName: "Anugerah Digital",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icon.png", sizes: "128x128", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/icon-192.png",
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    title: "Anugerah Digital",
    statusBarStyle: "default",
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
