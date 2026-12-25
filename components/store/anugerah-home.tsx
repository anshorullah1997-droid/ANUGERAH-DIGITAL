"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, MotionConfig } from "motion/react";
import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  FolderOpen,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { Navbar } from "@/components/store/navbar";
import { useCart } from "@/components/providers";
import { formatRupiah } from "@/lib/format";

export interface StoreCategory {
  id: string;
  name: string;
  slug: string;
}

export interface StoreProduct {
  id: string;
  title: string;
  slug: string;
  description: string;
  price: number;
  discountPrice: number | null;
  fileType: string;
  coverUrl: string;
  category: StoreCategory;
}

const TONE_MAP: Record<string, string> = {
  "ebook-panduan": "var(--langit)",
  "template-canva": "var(--tomat)",
  "spreadsheet-notion": "var(--daun)",
  "video-kursus": "var(--ungu)",
};

const ACCORDION_ITEMS = [
  {
    num: "01",
    title: "Link Google Drive Aman & Terproteksi",
    desc: "File asli tersimpan rapi di Google Drive. Link akses tidak pernah tampil di halaman publik sebelum pembayaranmu berstatus lunas.",
  },
  {
    num: "02",
    title: "Beli Sekali, Akses Selamanya",
    desc: "Begitu pesanan disetujui, kamu bisa membuka halaman portal pesanan kapan saja untuk mengunduh ulang file atau pembaruan materi.",
  },
  {
    num: "03",
    title: "Siap Pakai di HP maupun Laptop",
    desc: "Format PDF, template Canva, Google Sheets, hingga video tutorial sudah diuji agar nyaman langsung dipakai dari HP atau komputer.",
  },
  {
    num: "04",
    title: "Satu Link Toko untuk Semua Produk",
    desc: "Tidak perlu bingung cari produk di tumpukan link bio. Semua kategori, preview, keranjang, dan riwayat order ada di satu tempat.",
  },
];

const FAQ_ITEMS = [
  {
    q: "Bagaimana cara menerima file setelah membayar?",
    a: "Setelah pembayaran dikonfirmasi, buka halaman Portal Pesanan (/akses) menggunakan kode order & emailmu. Tombol unduh / buka Google Drive akan langsung aktif.",
  },
  {
    q: "Apakah perlu membuat akun dulu sebelum beli?",
    a: "Tidak perlu. Kamu cukup mengisi Nama, Email aktif, dan nomor WhatsApp saat checkout agar proses pembelian cepat.",
  },
  {
    q: "Apakah file bisa dibuka dari HP?",
    a: "Bisa. Semua e-book PDF, link duplikasi Canva, Google Sheets, dan video bisa langsung dibuka lewat HP Android, iPhone, maupun laptop.",
  },
  {
    q: "Bagaimana jika link akses saya hilang?",
    a: "Cukup buka menu Cek Pesanan di bagian atas website, lalu masukkan kode order dan email yang sama untuk membuka kembali semua filemu.",
  },
];

export function AnugrahHome({
  categories,
  products,
  setting,
}: {
  categories: StoreCategory[];
  products: StoreProduct[];
  setting?: {
    brandName: string;
    heroTitle: string;
    heroSubtitle: string;
    heroImagesJson: string;
    folderCardsJson: string;
    aboutTag: string;
    aboutText: string;
    aboutImageUrl: string;
    systemTitle: string;
    systemSubtitle: string;
    footerText: string;
    contactEmail: string;
  };
}) {
  const { items: cartItems, addItem, showToast } = useCart();

  // Filter state
  const [query, setQuery] = useState("");
  const [selectedCats, setSelectedCats] = useState<string[]>([]);
  const [onlyPromo, setOnlyPromo] = useState(false);

  // Accordion, Lightbox, Carousel & Sapa form state
  const [openAcc, setOpenAcc] = useState<number>(0);
  const [lightbox, setLightbox] = useState<{ url: string; title: string } | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);
  const carouselRef = useRef<HTMLDivElement>(null);
  const [sapaNama, setSapaNama] = useState("");
  const [sapaEmail, setSapaEmail] = useState("");
  const [sapaTopik, setSapaTopik] = useState("");
  const [sapaIsi, setSapaIsi] = useState("");
  const [sapaStatus, setSapaStatus] = useState("");

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const matchQ =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.name.toLowerCase().includes(q);
      const matchCat =
        selectedCats.length === 0 || selectedCats.includes(p.category.slug);
      const matchPromo =
        !onlyPromo ||
        (p.discountPrice !== null && p.discountPrice < p.price);
      return matchQ && matchCat && matchPromo;
    });
  }, [products, query, selectedCats, onlyPromo]);

  const toggleCat = (slug: string) => {
    setSelectedCats((prev) =>
      prev.includes(slug) ? prev.filter((c) => c !== slug) : [...prev, slug]
    );
  };

  const resetFilters = () => {
    setQuery("");
    setSelectedCats([]);
    setOnlyPromo(false);
  };

  const activeFilterCount =
    selectedCats.length + (query.trim() ? 1 : 0) + (onlyPromo ? 1 : 0);

  const handleSapaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sapaNama.trim() || !sapaEmail.trim() || !sapaIsi.trim()) {
      showToast("Mohon lengkapi nama, email, dan pesanmu.", "error");
      return;
    }
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: sapaNama,
          email: sapaEmail,
          topic: sapaTopik || "umum",
          message: sapaIsi,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Gagal mengirim pesan");
      const first = sapaNama.trim().split(" ")[0];
      setSapaStatus(
        `Terima kasih, ${first}! Pesanmu untuk ${setting?.brandName || "Anugerah Digital"} sudah tersimpan dan bisa dibaca admin.`
      );
      setSapaNama("");
      setSapaEmail("");
      setSapaTopik("");
      setSapaIsi("");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal mengirim pesan",
        "error"
      );
    }
  };

  const wordmarkChars = (setting?.brandName || "anugerah digital")
    .toLowerCase()
    .split("");

  const heroCards = useMemo(() => {
    const defaults = [
      {
        label: "E-Book PDF",
        sub: "",
        imageUrl:
          "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=480&q=75",
      },
      {
        label: "Template Canva",
        sub: "Siap edit 5 menit",
        imageUrl:
          "https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?auto=format&fit=crop&w=480&q=75",
      },
      {
        label: "Google Sheets",
        sub: "",
        imageUrl:
          "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=520&q=75",
      },
      {
        label: "Video Workshop",
        sub: "Akses Drive permanen",
        imageUrl:
          "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=480&q=75",
      },
      {
        label: "Aset Bisnis",
        sub: "",
        imageUrl:
          "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=480&q=75",
      },
    ];
    if (!setting?.heroImagesJson) return defaults;
    try {
      const parsed = JSON.parse(setting.heroImagesJson);
      if (Array.isArray(parsed) && parsed.length === 5) return parsed;
    } catch {
      // gunakan default
    }
    return defaults;
  }, [setting?.heroImagesJson]);

  // Auto-slide pelan di HP (berhenti otomatis saat pengguna menyentuh/geser atau membuka lightbox)
  useEffect(() => {
    if (carouselPaused || lightbox) return;
    if (typeof window === "undefined" || window.innerWidth > 640) return;
    const el = carouselRef.current;
    if (!el || heroCards.length <= 1) return;

    const timer = setInterval(() => {
      setActiveSlide((prev) => {
        const next = (prev + 1) % heroCards.length;
        const child = el.children[next] as HTMLElement | undefined;
        if (child) {
          el.scrollTo({
            left: child.offsetLeft - (el.clientWidth - child.offsetWidth) / 2,
            behavior: "smooth",
          });
        }
        return next;
      });
    }, 3600);

    return () => clearInterval(timer);
  }, [carouselPaused, lightbox, heroCards.length]);

  const scrollToSlide = (idx: number) => {
    const el = carouselRef.current;
    const targetIdx = (idx + heroCards.length) % heroCards.length;
    setActiveSlide(targetIdx);
    const child = el?.children[targetIdx] as HTMLElement | undefined;
    if (el && child) {
      el.scrollTo({
        left: child.offsetLeft - (el.clientWidth - child.offsetWidth) / 2,
        behavior: "smooth",
      });
    }
  };

  const folderCards = useMemo(() => {
    const defaults = [
      {
        color: "#86cdf5",
        title: "E-Book & Panduan",
        lead: "Panduan taktis yang bisa langsung dipraktikkan hari ini, bukan teori panjang.",
        imageUrl:
          "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=75",
        items: [
          ["Format", "PDF Interaktif", "Siap baca"],
          ["Perangkat", "HP & Laptop", "Responsif"],
        ] as Array<[string, string, string]>,
      },
      {
        color: "#ff6b3d",
        title: "Template Canva",
        lead: "Tinggal duplikasi link, ganti teks & warna brand, langsung siap posting.",
        imageUrl:
          "https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?auto=format&fit=crop&w=800&q=75",
        items: [
          ["Akun", "Canva Free / Pro", "100% edit"],
          ["Pengiriman", "Link Duplikasi", "Instan"],
        ] as Array<[string, string, string]>,
      },
      {
        color: "#82d46c",
        title: "Spreadsheet & Notion",
        lead: "Sistem pencatatan keuangan, stok, dan konten dengan rumus otomatis.",
        imageUrl:
          "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=75",
        items: [
          ["Platform", "Google Sheets", "Otomatis"],
          ["Tutorial", "Video Singkat", "Termasuk"],
        ] as Array<[string, string, string]>,
      },
    ];
    const palette = [
      "#86cdf5",
      "#ff6b3d",
      "#82d46c",
      "#ffcb3d",
      "#c4a8ff",
      "#ff9fc6",
      "#6ee7b7",
      "#fdba74",
    ];
    if (!setting?.folderCardsJson) return defaults;
    try {
      const parsed = JSON.parse(setting.folderCardsJson);
      if (Array.isArray(parsed) && parsed.length >= 1) {
        return parsed.map((item, idx) => {
          const fallback = defaults[idx] || {
            color: palette[idx % palette.length],
            title: `Rak ${idx + 1}`,
            lead: "Koleksi produk digital siap pakai.",
            imageUrl: defaults[0].imageUrl,
            items: defaults[0].items,
          };
          return {
            color:
              typeof item?.color === "string" && item.color.trim()
                ? item.color.trim()
                : fallback.color,
            tone: typeof item?.tone === "string" ? item.tone : undefined,
            title: item?.title || fallback.title,
            lead: item?.lead || fallback.lead,
            imageUrl: item?.imageUrl || fallback.imageUrl,
            items:
              Array.isArray(item?.items) && item.items.length > 0
                ? (item.items as Array<[string, string, string]>)
                : fallback.items,
          };
        });
      }
    } catch {
      // gunakan default
    }
    return defaults;
  }, [setting?.folderCardsJson]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col overflow-x-clip">
        <Navbar />

      <main id="top">
        {/* HERO */}
        <section className="pb-10">
          <div className="wrap hero__head">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.2, 0.75, 0.15, 1] }}
              className="hero__title"
            >
              {setting?.heroTitle || (
                <>
                  Produk digital untuk{" "}
                  <em style={{ "--t": "var(--daun)" } as React.CSSProperties}>
                    kreator
                  </em>{" "}
                  &amp;{" "}
                  <em style={{ "--t": "var(--kuning)" } as React.CSSProperties}>
                    bisnis
                  </em>
                  , siap pakai.
                </>
              )}
            </motion.h1>
            {setting?.heroSubtitle && (
              <p className="mx-auto mt-4 max-w-2xl text-center text-sm sm:text-base text-[var(--muted)]">
                {setting.heroSubtitle}
              </p>
            )}

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.12 }}
              className="mt-6 flex flex-wrap items-center justify-center gap-3"
            >
              <a href="#koleksi" className="ad-btn ad-btn--ic">
                <span>Lihat Katalog Produk</span>
                <span className="ad-btn__ic" aria-hidden="true">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </a>
              <Link href="/akses" className="ad-btn ad-btn--line">
                Cek Akses Pesanan
              </Link>
            </motion.div>

            {/* 5-Column Collage (3:4 pas tanpa ruang samping; auto-slide + swipe + gradien tepi di HP) */}
            <div
              className="collage-wrap"
              onMouseEnter={() => setCarouselPaused(true)}
              onMouseLeave={() => setCarouselPaused(false)}
              onTouchStart={() => setCarouselPaused(true)}
              onTouchEnd={() => setTimeout(() => setCarouselPaused(false), 3000)}
            >
              <span className="collage-fade collage-fade--left" aria-hidden="true" />
              <span className="collage-fade collage-fade--right" aria-hidden="true" />
              <div
                ref={carouselRef}
                onScroll={(e) => {
                  if (window.innerWidth > 640) return;
                  const el = e.currentTarget;
                  const center = el.scrollLeft + el.clientWidth / 2;
                  let best = 0;
                  let bestDist = Infinity;
                  Array.from(el.children).forEach((node, i) => {
                    const child = node as HTMLElement;
                    const dist = Math.abs(
                      child.offsetLeft + child.offsetWidth / 2 - center
                    );
                    if (dist < bestDist) {
                      bestDist = dist;
                      best = i;
                    }
                  });
                  setActiveSlide(best);
                }}
                className="collage"
              >
                {heroCards.map((card, i) => {
                  const tones = [
                    "var(--langit)",
                    "var(--pink)",
                    "var(--daun)",
                    "var(--tomat)",
                    "var(--ungu)",
                  ];
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() =>
                        setLightbox({ url: card.imageUrl, title: card.label })
                      }
                      className="look"
                      style={{ "--t": tones[i % tones.length] } as React.CSSProperties}
                      aria-label={`Perbesar gambar ${card.label}`}
                    >
                      <div className="look__frame">
                        <img src={card.imageUrl} alt={card.label} />
                      </div>
                      <span className="look__cap">
                        {card.label}
                        {card.sub && <small>{card.sub}</small>}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Navigasi dots + panah khusus HP */}
            <div className="mt-2 flex items-center justify-center gap-2 sm:hidden">
              <button
                type="button"
                onClick={() => scrollToSlide(activeSlide - 1)}
                aria-label="Geser ke kiri"
                className="grid h-7 w-7 place-items-center rounded-full border border-[var(--line)] bg-[var(--surface)]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <div className="flex items-center gap-1.5">
                {heroCards.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => scrollToSlide(i)}
                    aria-label={`Lihat kartu ${i + 1}`}
                    className={`h-2 rounded-full transition-all ${
                      activeSlide === i
                        ? "w-5 bg-[var(--ink)]"
                        : "w-2 bg-[var(--line)]"
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => scrollToSlide(activeSlide + 1)}
                aria-label="Geser ke kanan"
                className="grid h-7 w-7 place-items-center rounded-full border border-[var(--line)] bg-[var(--surface)]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-center text-[11px] font-semibold text-[var(--muted)] sm:hidden">
              Geser kiri / kanan · Ketuk gambar untuk memperbesar
            </p>
          </div>

          {/* Tickers */}
          <div className="overflow-x-clip">
          <div className="ticker" aria-hidden="true">
            <ul className="ticker__track">
              <li>E-Book &amp; Playbook</li>
              <li>Template Canva</li>
              <li>Google Sheets</li>
              <li>Video Workshop</li>
              <li>Akses Google Drive Aman</li>
              <li>E-Book &amp; Playbook</li>
              <li>Template Canva</li>
              <li>Google Sheets</li>
              <li>Video Workshop</li>
              <li>Akses Google Drive Aman</li>
            </ul>
          </div>
          <div className="ticker ticker--alt" aria-hidden="true">
            <ul className="ticker__track">
              <li>Bayar Sekali Pakai Selamanya</li>
              <li>Langsung Terbuka Setelah Lunas</li>
              <li>Satu Toko untuk Semua Produk</li>
              <li>Anugerah Digital</li>
              <li>Bayar Sekali Pakai Selamanya</li>
              <li>Langsung Terbuka Setelah Lunas</li>
              <li>Satu Toko untuk Semua Produk</li>
              <li>Anugerah Digital</li>
            </ul>
          </div>
          </div>
        </section>

        {/* TENTANG */}
        <section id="tentang" className="py-10 sm:py-16">
          <div className="wrap grid grid-cols-1 gap-6 lg:gap-10 lg:grid-cols-12 items-start">
            <figure className="lg:col-span-4 flex flex-col items-center gap-3">
              <div className="aspect-square w-36 sm:w-44 lg:w-52 rounded-full bg-white p-2 overflow-hidden border-2 border-[var(--line)] shadow-md">
                <img
                  src={
                    setting?.aboutImageUrl ||
                    "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=75"
                  }
                  alt={setting?.brandName || "Anugerah Digital"}
                  className="h-full w-full rounded-full object-cover"
                  loading="lazy"
                />
              </div>
              <figcaption className="text-center">
                <span className="block text-sm font-bold">
                  {setting?.brandName || "Anugerah Digital"}
                </span>
                <span className="block text-xs text-[var(--muted)]">
                  Studio Produk Digital Kreatif
                </span>
              </figcaption>
            </figure>

            <div className="lg:col-span-8 space-y-4">
              <span
                className="tag"
                style={{ "--t": "var(--daun)" } as React.CSSProperties}
              >
                {setting?.aboutTag || "Tentang Anugerah Digital"}
              </span>
              <div className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-6">
                <p className="text-[14px] sm:text-[15.5px] leading-relaxed text-[var(--ink)] whitespace-pre-line">
                  {setting?.aboutText ||
                    "Kami merancang aset digital yang langsung bisa dipakai kerja dan jualan—dari template desain, spreadsheet keuangan, hingga panduan praktis tanpa basa-basi. Semua tersusun rapi di satu toko, bukan tercecer di banyak link."}
                </p>
              </div>

              <ul className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 pt-1">
                <li className="tone-2 rounded-[16px] bg-[var(--t)] p-3.5 sm:p-4 text-[#1c1a14]">
                  <b
                    className="block text-2xl sm:text-3xl font-bold tracking-tight"
                    style={{ fontFamily: "var(--display)" }}
                  >
                    {products.length}+
                  </b>
                  <span className="mt-0.5 block text-xs sm:text-sm font-medium">
                    produk digital siap pakai
                  </span>
                </li>
                <li className="tone-4 rounded-[16px] bg-[var(--t)] p-3.5 sm:p-4 text-[#1c1a14]">
                  <b
                    className="block text-2xl sm:text-3xl font-bold tracking-tight"
                    style={{ fontFamily: "var(--display)" }}
                  >
                    {categories.length}
                  </b>
                  <span className="mt-0.5 block text-xs sm:text-sm font-medium">
                    kategori utama terkurasi
                  </span>
                </li>
                <li className="tone-3 rounded-[16px] bg-[var(--t)] p-3.5 sm:p-4 text-[#1c1a14]">
                  <b
                    className="block text-2xl sm:text-3xl font-bold tracking-tight"
                    style={{ fontFamily: "var(--display)" }}
                  >
                    100%
                  </b>
                  <span className="mt-0.5 block text-xs sm:text-sm font-medium">
                    akses via Google Drive aman
                  </span>
                </li>
                <li className="tone-6 rounded-[16px] bg-[var(--t)] p-3.5 sm:p-4 text-[#1c1a14]">
                  <b
                    className="block text-2xl sm:text-3xl font-bold tracking-tight"
                    style={{ fontFamily: "var(--display)" }}
                  >
                    1×
                  </b>
                  <span className="mt-0.5 block text-xs sm:text-sm font-medium">
                    bayar, akses selamanya
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* STICKY FOLDERS: RAK UTAMA (klasik, tinggi seragam 100% klop, warna & jumlah dinamis) */}
        <section id="kategori" className="pt-12 sm:pt-20 pb-8 sm:pb-12">
          <div className="wrap space-y-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
              <div>
                <span
                  className="tag"
                  style={{ "--t": "var(--tomat)" } as React.CSSProperties}
                >
                  Kategori pilihan
                </span>
                <h2 className="h2 mt-4">Rak utama di toko kami.</h2>
              </div>
              <p className="lead">
                Setiap produk disimpan rapi di Google Drive dan hanya terbuka
                setelah pesananmu terkonfirmasi lunas.
              </p>
            </div>

            <div className="space-y-10 sm:space-y-14 pb-[18vh] sm:pb-[24vh]">
              {folderCards.map((f, idx) => {
                const hex = f.color || "#86cdf5";
                const clean = hex.replace("#", "");
                const r =
                  clean.length === 6
                    ? Number.parseInt(clean.slice(0, 2), 16) / 255
                    : 0.6;
                const g =
                  clean.length === 6
                    ? Number.parseInt(clean.slice(2, 4), 16) / 255
                    : 0.7;
                const b =
                  clean.length === 6
                    ? Number.parseInt(clean.slice(4, 6), 16) / 255
                    : 0.8;
                const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
                const inkColor = lum < 0.48 ? "#fffdf8" : "#1c1a14";
                const borderLine =
                  inkColor === "#fffdf8"
                    ? "rgba(255, 253, 248, 0.26)"
                    : "rgba(28, 26, 20, 0.24)";

                return (
                  <article
                    key={`${f.title}-${idx}`}
                    className="folder"
                    style={
                      {
                        "--i": idx,
                        "--n": folderCards.length,
                        "--t": hex,
                        "--on": inkColor,
                      } as React.CSSProperties
                    }
                  >
                    <div className="folder__tab" title={f.title}>
                      <span>{f.title}</span>
                    </div>
                    <div className="folder__body">
                      <div className="flex h-full min-h-0 flex-col justify-between gap-4 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        <p className="text-[14.5px] sm:text-[16.5px] lg:text-[18px] leading-[1.6] font-medium">
                          {f.lead}
                        </p>
                        <ul style={{ borderTop: `1.5px solid ${borderLine}` }}>
                          {(f.items as Array<[string, string, string]>).map(
                            ([k, sub, val], sIdx) => (
                              <li
                                key={`${k}-${sIdx}`}
                                className="flex items-center justify-between gap-3 py-2.5 sm:py-3"
                                style={{
                                  borderBottom: `1.5px solid ${borderLine}`,
                                }}
                              >
                                <div className="min-w-0">
                                  <p className="text-[14.5px] sm:text-[16px] font-bold leading-tight">
                                    {k}
                                  </p>
                                  {sub && (
                                    <p className="text-xs sm:text-[13px] opacity-80">
                                      {sub}
                                    </p>
                                  )}
                                </div>
                                <span
                                  className="text-[16px] sm:text-[19px] lg:text-[21px] font-bold whitespace-nowrap"
                                  style={{ fontFamily: "var(--display)" }}
                                >
                                  {val}
                                </span>
                              </li>
                            )
                          )}
                        </ul>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setLightbox({ url: f.imageUrl, title: f.title })
                        }
                        aria-label={`Perbesar gambar ${f.title}`}
                        className="mx-auto w-[184px] sm:w-full sm:max-w-[300px] md:max-w-[340px] lg:max-w-[360px] aspect-square overflow-hidden rounded-[16px] sm:rounded-[20px] cursor-pointer border-0 p-0 shadow-md shrink-0"
                      >
                        <img
                          src={f.imageUrl}
                          alt={f.title}
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* KOLEKSI PRODUK DIGITAL (INTERAKTIF + DATABASE ASLI) */}
        <section id="koleksi" className="pt-10 sm:pt-14 pb-16 sm:pb-24">
          <div className="wrap space-y-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
              <div>
                <span
                  className="tag"
                  style={{ "--t": "var(--daun)" } as React.CSSProperties}
                >
                  Katalog Anugerah Digital
                </span>
                <h2 className="h2 mt-4">Pilih aset yang kamu butuhkan.</h2>
              </div>
              <p className="lead">
                Cari nama produk atau saring per kategori. Tambahkan ke
                keranjang untuk langsung checkout dalam hitungan detik.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[270px_minmax(0,1fr)] gap-8 items-start">
              {/* Sidebar Filter (ringkas di HP/Tablet, sticky di PC) */}
              <aside className="rounded-[var(--r)] bg-[var(--soft)] p-4 sm:p-5 space-y-4 lg:space-y-6 lg:sticky lg:top-[88px]">
                <div>
                  <label
                    htmlFor="ad-search"
                    className="block font-bold text-base sm:text-lg mb-2"
                    style={{ fontFamily: "var(--display)" }}
                  >
                    Cari Produk
                  </label>
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
                    <input
                      id="ad-search"
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="E-book, Canva, Sheets..."
                      className="h-10 w-full rounded-full border border-[var(--line)] bg-[var(--surface)] pl-10 pr-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[var(--tomat)]"
                    />
                  </div>
                </div>

                <div>
                  <p
                    className="font-bold text-base sm:text-lg mb-2"
                    style={{ fontFamily: "var(--display)" }}
                  >
                    Kategori
                  </p>
                  <div className="flex flex-nowrap lg:flex-wrap gap-2 overflow-x-auto pb-1">
                    <button
                      type="button"
                      onClick={() => setSelectedCats([])}
                      className={`h-9 shrink-0 rounded-full px-3.5 text-sm font-semibold transition ${
                        selectedCats.length === 0
                          ? "bg-[var(--ink)] text-[var(--bg)]"
                          : "border border-[var(--line)] bg-[var(--surface)]"
                      }`}
                    >
                      Semua ({products.length})
                    </button>
                    {categories.map((cat) => {
                      const active = selectedCats.includes(cat.slug);
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => toggleCat(cat.slug)}
                          style={{
                            backgroundColor: active
                              ? TONE_MAP[cat.slug] || "var(--kuning)"
                              : undefined,
                            color: active ? "#1c1a14" : undefined,
                          }}
                          className={`h-9 shrink-0 rounded-full px-3.5 text-sm font-semibold transition ${
                            active
                              ? "border border-[#1c1a14]"
                              : "border border-[var(--line)] bg-[var(--surface)]"
                          }`}
                        >
                          {cat.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p
                    className="font-bold text-lg mb-2"
                    style={{ fontFamily: "var(--display)" }}
                  >
                    Label
                  </p>
                  <label className="flex items-center gap-3 rounded-[14px] border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2.5 text-sm font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={onlyPromo}
                      onChange={(e) => setOnlyPromo(e.target.checked)}
                      className="h-4 w-4 accent-[var(--tomat)]"
                    />
                    Sedang Harga Promo
                  </label>
                </div>

                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="w-full rounded-full bg-[#d93b2b] px-4 py-2 text-sm font-bold text-white"
                  >
                    Reset Filter ({activeFilterCount})
                  </button>
                )}
              </aside>

              {/* Product Grid */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-[var(--muted)]">
                    Menampilkan {filteredProducts.length} dari {products.length}{" "}
                    produk digital
                  </p>
                </div>

                {filteredProducts.length === 0 ? (
                  <div className="rounded-[var(--r)] bg-[var(--soft)] p-10 text-center space-y-3">
                    <p className="text-xl font-bold">
                      Belum ada produk yang cocok dengan filter ini.
                    </p>
                    <p className="text-sm text-[var(--muted)]">
                      Coba ubah kata kunci atau klik Reset Filter untuk melihat
                      semua katalog Anugerah Digital.
                    </p>
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="ad-btn ad-btn--sm"
                    >
                      Tampilkan Semua Produk
                    </button>
                  </div>
                ) : (
                  <ul className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-5">
                    {filteredProducts.map((p, idx) => {
                      const inCart = cartItems.some((c) => c.id === p.id);
                      const finalPrice = p.discountPrice ?? p.price;
                      const hasDiscount =
                        p.discountPrice !== null && p.discountPrice < p.price;
                      const tone = TONE_MAP[p.category.slug] || "var(--kuning)";

                      return (
                        <motion.li
                          key={p.id}
                          initial={{ opacity: 0, y: 18 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, amount: 0.12 }}
                          transition={{
                            duration: 0.32,
                            delay: Math.min(idx * 0.04, 0.2),
                          }}
                          className="pcard"
                          style={{ "--t": tone } as React.CSSProperties}
                        >
                          <Link
                            href={`/produk/${p.slug}`}
                            className="block p-1.5 sm:p-2 bg-[var(--t)]"
                          >
                            <div className="aspect-square w-full overflow-hidden rounded-[calc(var(--r)-8px)]">
                              <img
                                src={p.coverUrl}
                                alt={p.title}
                                className="h-full w-full object-cover"
                                loading="lazy"
                              />
                            </div>
                          </Link>

                          <div className="flex flex-1 flex-col p-2.5 sm:p-4">
                            <div className="flex flex-wrap items-center gap-1">
                              <p className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[var(--muted)] truncate max-w-full">
                                {p.category.name}
                              </p>
                              <span className="hidden sm:inline-block rounded-full bg-[var(--soft)] px-2 py-0.5 text-[10px] font-bold">
                                {p.fileType}
                              </span>
                              {hasDiscount && (
                                <span className="rounded-full bg-[var(--tomat)] px-1.5 sm:px-2 py-0.5 text-[9.5px] sm:text-[10px] font-bold text-white">
                                  Promo
                                </span>
                              )}
                            </div>
                            <Link href={`/produk/${p.slug}`} className="mt-1">
                              <h3 className="text-[13px] sm:text-base font-bold leading-snug line-clamp-2 hover:underline">
                                {p.title}
                              </h3>
                            </Link>

                            <div className="mt-auto pt-2.5 sm:pt-4 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                              <div>
                                {hasDiscount && (
                                  <p className="text-[10px] sm:text-xs text-[var(--muted)] line-through tabular-nums">
                                    {formatRupiah(p.price)}
                                  </p>
                                )}
                                <p
                                  className="text-sm sm:text-lg font-bold tabular-nums leading-tight"
                                  style={{ fontFamily: "var(--display)" }}
                                >
                                  {formatRupiah(finalPrice)}
                                </p>
                              </div>

                              <button
                                type="button"
                                onClick={() =>
                                  addItem({
                                    id: p.id,
                                    slug: p.slug,
                                    title: p.title,
                                    price: p.price,
                                    discountPrice: p.discountPrice,
                                    fileType: p.fileType,
                                    coverUrl: p.coverUrl,
                                  })
                                }
                                className={`inline-flex h-8 sm:h-9 w-full sm:w-auto items-center justify-center gap-1 rounded-full px-2.5 sm:px-3.5 text-[11px] sm:text-xs font-bold transition ${
                                  inCart
                                    ? "border border-[var(--line)] bg-[var(--soft)]"
                                    : "bg-[var(--ink)] text-[var(--bg)] hover:bg-[var(--kuning)] hover:text-[#1c1a14]"
                                }`}
                              >
                                {inCart ? (
                                  <>
                                    <Check className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                                    Di Keranjang
                                  </>
                                ) : (
                                  <>
                                    <Plus className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                                    Keranjang
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        </motion.li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* JANJI PANEL HIJAU GELAP */}
        <section id="janji" className="py-8">
          <div className="panel-dark p-6 sm:p-12 space-y-8">
            <div className="space-y-4 max-w-3xl">
              <span
                className="tag"
                style={{ "--t": "var(--kuning)" } as React.CSSProperties}
              >
                Sistem Anugerah Digital
              </span>
              <h2 className="text-4xl sm:text-6xl font-extrabold leading-none tracking-tight">
                {setting?.systemTitle || "Sekali bayar, akses aman"}
                <span className="inline-block h-3 w-3 rounded-full bg-[var(--kuning)] ml-1" />
              </h2>
              <p className="text-base sm:text-xl text-[var(--panel-muted)]">
                {setting?.systemSubtitle ||
                  "Gudang file tetap aman di Google Drive, sementara website ini bertindak sebagai etalase, kasir, dan kurir otomatisnya."}
              </p>
            </div>

            <div className="divide-y divide-white/15 border-t border-white/15">
              {ACCORDION_ITEMS.map((item, idx) => {
                const isOpen = openAcc === idx;
                return (
                  <div key={item.num} className="py-5">
                    <button
                      type="button"
                      onClick={() => setOpenAcc(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center gap-4 text-left"
                    >
                      <span className="text-sm font-bold text-[var(--panel-muted)] w-8">
                        {item.num}
                      </span>
                      <span
                        className={`flex-1 text-xl sm:text-3xl font-bold tracking-tight transition ${
                          isOpen ? "text-[var(--kuning)]" : "hover:text-[var(--kuning)]"
                        }`}
                        style={{ fontFamily: "var(--display)" }}
                      >
                        {item.title}
                      </span>
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/40 text-sm font-bold">
                        {isOpen ? "−" : "+"}
                      </span>
                    </button>
                    {isOpen && (
                      <p className="mt-3 pl-12 max-w-2xl text-base text-[var(--panel-muted)]">
                        {item.desc}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ALUR BELI (PROSES) */}
        <section id="proses" className="py-16 sm:py-24">
          <div className="wrap space-y-12">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <div className="space-y-4">
                <span
                  className="tag"
                  style={{ "--t": "var(--langit)" } as React.CSSProperties}
                >
                  Cara belanja
                </span>
                <h2 className="h2">Lima langkah sampai file terbuka.</h2>
                <p className="lead">
                  Prosesnya dirancang sesingkat mungkin agar pembeli langsung
                  mendapatkan produk tanpa perlu registrasi yang rumit.
                </p>
              </div>
              <div className="rounded-[var(--r)] bg-[var(--soft)] p-6 space-y-3">
                <div className="flex items-center gap-2 font-bold">
                  <ShieldCheck className="h-5 w-5 text-[var(--panel)]" />
                  <span>Analogi Sistem Toko</span>
                </div>
                <p className="text-sm text-[var(--muted)]">
                  Website ini adalah <strong>Etalase &amp; Kasir</strong>,
                  sedangkan <strong>Google Drive</strong> adalah gudang file
                  aslimu. Pembeli hanya menerima kunci akses setelah transaksi
                  lunas.
                </p>
              </div>
            </div>

            <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {[
                ["01", "var(--langit)", "Pilih Produk", "Cari & masukkan ke keranjang"],
                ["02", "var(--kuning)", "Checkout", "Isi Nama, Email & WhatsApp"],
                ["03", "var(--daun)", "Bayar", "Transfer / QRIS & kirim bukti"],
                ["04", "var(--pink)", "Verifikasi", "Admin setujui pesanan lunas"],
                ["05", "var(--tomat)", "Akses Drive", "Download file di Portal /akses"],
              ].map(([num, color, title, desc]) => (
                <li
                  key={num}
                  className="rounded-[var(--r)] border border-[var(--line)] bg-[var(--surface)] p-5 space-y-2"
                >
                  <span
                    className="inline-block rounded-full px-3 py-0.5 text-xs font-bold text-[#1c1a14]"
                    style={{ backgroundColor: color }}
                  >
                    Langkah {num}
                  </span>
                  <h3 className="text-lg font-bold">{title}</h3>
                  <p className="text-sm text-[var(--muted)]">{desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="py-12 sm:py-20 bg-[var(--soft)]">
          <div className="wrap grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-4">
              <span
                className="tag"
                style={{ "--t": "var(--tomat)" } as React.CSSProperties}
              >
                Tanya jawab
              </span>
              <h2 className="h2">Yang sering ditanyakan.</h2>
              <p className="lead">
                Masih ada pertanyaan soal produk atau cara aksesnya? Kirim
                pesan lewat formulir di bawah.
              </p>
            </div>
            <div className="lg:col-span-7 divide-y divide-[var(--line)] border-t border-b border-[var(--line)]">
              {FAQ_ITEMS.map((faq) => (
                <details key={faq.q} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-lg sm:text-xl">
                    <span>{faq.q}</span>
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[var(--line)] text-sm group-open:rotate-45 transition">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-sm sm:text-base text-[var(--muted)]">
                    {faq.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* SAPA KAMI */}
        <section id="sapa" className="py-16 sm:py-24">
          <div className="wrap grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-6 space-y-5">
              <span
                className="tag"
                style={{ "--t": "var(--kuning)" } as React.CSSProperties}
              >
                Hubungi kami
              </span>
              <h2 className="h2">Tanya produk, atau request aset baru.</h2>
              <p className="lead">
                Butuh bantuan soal akses file Google Drive atau ingin kerja sama
                bundling tim? Tulis pesanmu di samping.
              </p>
              <div className="grid grid-cols-2 gap-4 pt-2 text-sm">
                <div>
                  <p className="text-xs text-[var(--muted)]">Brand &amp; Kontak</p>
                  <p className="font-bold">
                    {setting?.brandName || "Anugerah Digital"}
                  </p>
                  <p className="text-xs text-[var(--muted)]">
                    {setting?.contactEmail || "halo@anugerahdigital.id"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[var(--muted)]">Portal Pesanan</p>
                  <Link href="/akses" className="font-bold underline">
                    /akses
                  </Link>
                </div>
              </div>
            </div>

            <form
              onSubmit={handleSapaSubmit}
              className="lg:col-span-6 rounded-[var(--r-xl)] bg-[var(--langit)] p-6 sm:p-8 text-[#1c1a14] space-y-4"
            >
              <h3 className="text-2xl font-bold">Kirim Pesan ke Anugerah Digital</h3>
              <div className="space-y-1">
                <label className="block text-sm font-bold" htmlFor="sapa-nama">
                  Nama
                </label>
                <input
                  id="sapa-nama"
                  required
                  value={sapaNama}
                  onChange={(e) => setSapaNama(e.target.value)}
                  className="h-12 w-full rounded-[14px] border border-[#1c1a14] bg-[#fffdf8] px-4 text-sm text-[#1c1a14]"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-sm font-bold" htmlFor="sapa-email">
                  Email
                </label>
                <input
                  id="sapa-email"
                  type="email"
                  required
                  value={sapaEmail}
                  onChange={(e) => setSapaEmail(e.target.value)}
                  className="h-12 w-full rounded-[14px] border border-[#1c1a14] bg-[#fffdf8] px-4 text-sm text-[#1c1a14]"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-sm font-bold" htmlFor="sapa-topik">
                  Topik
                </label>
                <select
                  id="sapa-topik"
                  value={sapaTopik}
                  onChange={(e) => setSapaTopik(e.target.value)}
                  className="h-12 w-full rounded-[14px] border border-[#1c1a14] bg-[#fffdf8] px-4 text-sm text-[#1c1a14]"
                >
                  <option value="">Pilih topik</option>
                  <option value="produk">Tanya isi produk</option>
                  <option value="akses">Bantuan akses Google Drive</option>
                  <option value="request">Request template baru</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="block text-sm font-bold" htmlFor="sapa-isi">
                  Pesan
                </label>
                <textarea
                  id="sapa-isi"
                  required
                  rows={3}
                  value={sapaIsi}
                  onChange={(e) => setSapaIsi(e.target.value)}
                  className="w-full rounded-[14px] border border-[#1c1a14] bg-[#fffdf8] p-4 text-sm text-[#1c1a14]"
                />
              </div>
              <button type="submit" className="ad-btn ad-btn--ic">
                <span>Kirim Pesan</span>
                <span className="ad-btn__ic" aria-hidden="true">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </button>
              {sapaStatus && (
                <p className="text-sm font-bold text-[#1c1a14]">{sapaStatus}</p>
              )}
            </form>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="panel-dark mb-3 mt-6 px-6 py-12 sm:px-12 sm:py-16">
        <div className="wrap">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-5 space-y-5">
              <p
                className="text-3xl sm:text-4xl font-extrabold leading-tight"
                style={{ fontFamily: "var(--display)" }}
              >
                {setting?.footerText || "Aset digital rapi, siap pakai setiap hari."}
              </p>
              <a href="#koleksi" className="ad-btn ad-btn--light ad-btn--ic">
                <span>Jelajahi Katalog</span>
                <span className="ad-btn__ic" aria-hidden="true">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </a>
            </div>
            <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6 text-sm">
              <div>
                <h3 className="font-bold text-[var(--panel-muted)] mb-3">
                  Toko
                </h3>
                <ul className="space-y-2">
                  <li>
                    <a href="#koleksi" className="hover:underline">
                      Semua Produk
                    </a>
                  </li>
                  <li>
                    <a href="#kategori" className="hover:underline">
                      Kategori
                    </a>
                  </li>
                  <li>
                    <Link href="/checkout" className="hover:underline">
                      Checkout
                    </Link>
                  </li>
                </ul>
              </div>
              <div>
                <h3 className="font-bold text-[var(--panel-muted)] mb-3">
                  Pembeli
                </h3>
                <ul className="space-y-2">
                  <li>
                    <Link href="/akses" className="hover:underline">
                      Cek Pesanan
                    </Link>
                  </li>
                  <li>
                    <a href="#proses" className="hover:underline">
                      Cara Beli
                    </a>
                  </li>
                  <li>
                    <a href="#faq" className="hover:underline">
                      FAQ
                    </a>
                  </li>
                </ul>
              </div>
              <div>
                <h3 className="font-bold text-[var(--panel-muted)] mb-3">
                  Pengelola
                </h3>
                <ul className="space-y-2">
                  <li>
                    <Link href="/admin" className="hover:underline">
                      Dashboard Admin
                    </Link>
                  </li>
                  <li>
                    <a href="#sapa" className="hover:underline">
                      Kontak
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <p className="wordmark" aria-label="anugerah digital">
            {wordmarkChars.map((ch, idx) => (
              <span key={idx} className="ch" aria-hidden="true">
                {ch === " " ? "\u00a0" : ch}
              </span>
            ))}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-5 text-xs text-[var(--panel-muted)]">
            <span>© 2026 Anugerah Digital. Toko Produk Digital.</span>
            <a href="#top" className="hover:underline">
              Kembali ke atas ↑
            </a>
          </div>
        </div>
      </footer>

      {/* Lightbox Zoom Preview */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-[2px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg rounded-[20px] bg-[var(--surface)] p-3 border-2 border-[#1c1a14] shadow-2xl space-y-2"
          >
            <div className="flex items-center justify-between px-1">
              <p className="text-sm font-bold truncate pr-2">
                {lightbox.title}
              </p>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="Tutup preview"
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--soft)] border border-[var(--line)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <img
              src={lightbox.url}
              alt={lightbox.title}
              className="w-full max-h-[75vh] rounded-[14px] object-contain bg-[var(--soft)]"
            />
          </div>
        </div>
      )}
      </div>
    </MotionConfig>
  );
}
