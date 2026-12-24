"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  Layers,
  RotateCw,
  Shuffle,
  Sparkles,
} from "lucide-react";
import { Navbar } from "@/components/store/navbar";

interface RuangModule {
  id: string;
  categoryLabel: string;
  moduleType: string; // worksheet | flashcard | ebook | drive
  title: string;
  description: string;
  contentData: string;
  fileUrl: string;
}

interface RuangProduct {
  id: string;
  title: string;
  fileType: string;
  coverUrl: string;
  categoryName: string;
  secretFileUrl: string;
  modules: RuangModule[];
}

interface RuangResponse {
  orderCode: string;
  buyerName: string;
  paidAt: string | null;
  products: RuangProduct[];
}

function getDrivePreviewUrl(url: string): string | null {
  const fileMatch = url.match(/drive\.google\.com\/file\/d\/([^/]+)/);
  if (fileMatch?.[1]) {
    return `https://drive.google.com/file/d/${fileMatch[1]}/preview`;
  }
  return null;
}

function FlashcardDeck({ mod }: { mod: RuangModule }) {
  const cards = useMemo(() => {
    const lines = mod.contentData
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    const parsed = lines.map((line) => {
      const [front, back] = line.split("|").map((s) => s.trim());
      return {
        front: front || line,
        back: back || "Klik untuk melihat detail pada file PDF.",
      };
    });
    return parsed.length > 0
      ? parsed
      : [{ front: mod.title, back: mod.description }];
  }, [mod]);

  const [order, setOrder] = useState<number[]>(() => cards.map((_, i) => i));
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    setOrder(cards.map((_, i) => i));
    setIdx(0);
    setFlipped(false);
  }, [cards]);

  const current = cards[order[idx] ?? 0] || cards[0];

  const handleShuffle = () => {
    const copy = [...order].sort(() => Math.random() - 0.5);
    setOrder(copy);
    setIdx(0);
    setFlipped(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs font-bold text-[var(--muted)]">
        <span>
          Kartu {idx + 1} dari {cards.length} (klik kartu untuk membalik)
        </span>
        <button
          type="button"
          onClick={handleShuffle}
          className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1 hover:bg-[var(--kuning)] hover:text-[#1c1a14]"
        >
          <Shuffle className="h-3.5 w-3.5" />
          Acak Kartu
        </button>
      </div>

      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        className={`w-full min-h-[200px] rounded-[22px] border-2 border-[#1c1a14] p-6 sm:p-8 text-center transition-all flex flex-col items-center justify-center gap-3 shadow-[0_5px_0_#1c1a14] ${
          flipped
            ? "bg-[var(--panel)] text-[var(--on-panel)]"
            : "bg-[var(--kuning)] text-[#1c1a14]"
        }`}
      >
        <span className="inline-flex items-center gap-1 rounded-full border border-current px-3 py-0.5 text-[11px] font-bold uppercase">
          <RotateCw className="h-3 w-3" />
          {flipped ? "Jawaban / Penjelasan" : "Sisi Depan"}
        </span>
        <p
          className="text-xl sm:text-3xl font-bold leading-snug"
          style={{ fontFamily: "var(--display)" }}
        >
          {flipped ? current.back : current.front}
        </p>
      </button>

      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            setIdx((i) => (i - 1 + cards.length) % cards.length);
            setFlipped(false);
          }}
          className="ad-btn ad-btn--sm ad-btn--line"
        >
          <ChevronLeft className="h-4 w-4 mr-1" />
          Sebelumnya
        </button>
        <button
          type="button"
          onClick={() => {
            setIdx((i) => (i + 1) % cards.length);
            setFlipped(false);
          }}
          className="ad-btn ad-btn--sm"
        >
          Berikutnya
          <ChevronRight className="h-4 w-4 ml-1" />
        </button>
      </div>
    </div>
  );
}

export default function RuangTokenPage() {
  const params = useParams<{ token: string }>();
  const [data, setData] = useState<RuangResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCat, setSelectedCat] = useState("Semua");
  const [completedIds, setCompletedIds] = useState<string[]>([]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/ruang/${params.token}`);
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Token tidak valid");
        setData(json);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Gagal memuat ruang akses");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [params.token]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(`ruang_done_${params.token}`);
      if (saved) setCompletedIds(JSON.parse(saved));
    } catch {
      // abaikan
    }
  }, [params.token]);

  const toggleDone = (id: string) => {
    setCompletedIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id];
      try {
        localStorage.setItem(`ruang_done_${params.token}`, JSON.stringify(next));
      } catch {
        // abaikan
      }
      return next;
    });
  };

  const allModules = useMemo(() => {
    if (!data) return [];
    return data.products.flatMap((prod) => {
      if (prod.modules.length > 0) {
        return prod.modules.map((m) => ({ ...m, productTitle: prod.title }));
      }
      return [
        {
          id: prod.id,
          categoryLabel: prod.categoryName,
          moduleType: "drive",
          title: prod.title,
          description: `Akses file ${prod.fileType} yang sudah kamu beli.`,
          contentData: "",
          fileUrl: prod.secretFileUrl,
          productTitle: prod.title,
        },
      ];
    });
  }, [data]);

  const categoryTabs = useMemo(() => {
    const labels = Array.from(new Set(allModules.map((m) => m.categoryLabel)));
    return ["Semua", ...labels];
  }, [allModules]);

  const visibleModules = useMemo(() => {
    if (selectedCat === "Semua") return allModules;
    return allModules.filter((m) => m.categoryLabel === selectedCat);
  }, [allModules, selectedCat]);

  const iconForType = (type: string) => {
    if (type === "flashcard") return <Layers className="h-4 w-4" />;
    if (type === "ebook") return <BookOpen className="h-4 w-4" />;
    return <FileText className="h-4 w-4" />;
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 space-y-8">
        {loading && (
          <div className="neo-box h-64 animate-pulse bg-[var(--surface-2)]" />
        )}

        {!loading && error && (
          <div className="neo-box p-10 text-center space-y-4">
            <p className="text-xl font-bold text-[var(--danger)]">{error}</p>
            <p className="text-sm text-[var(--muted)]">
              Pastikan kamu menggunakan link token yang benar atau cek status
              pesananmu di portal pesanan.
            </p>
            <Link href="/akses" className="ad-btn ad-btn--sm">
              Cek Pesanan
            </Link>
          </div>
        )}

        {!loading && data && (
          <>
            {/* Header Ruang Akses */}
            <section className="panel-dark p-6 sm:p-8 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span
                  className="tag"
                  style={{ "--t": "var(--kuning)" } as React.CSSProperties}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Ruang Akses Digital Eksklusif
                </span>
                <span className="rounded-full border border-white/25 px-3 py-1 text-xs font-bold">
                  Order: {data.orderCode}
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-bold">
                Halo, {data.buyerName}! Selamat belajar &amp; berkarya.
              </h1>
              <p className="text-sm sm:text-base text-[var(--panel-muted)] max-w-2xl">
                Semua materi di bawah ini dikelompokkan per kategori agar lebih
                nyaman dibuka langsung dari web, lengkap dengan kartu flash
                interaktif dan file cetak Google Drive.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3 text-xs font-bold">
                <span className="rounded-full bg-[var(--daun)] px-3 py-1 text-[#1c1a14]">
                  Progres: {completedIds.length} / {allModules.length} materi selesai
                </span>
              </div>
            </section>

            {/* Filter Kategori Materi */}
            <section className="flex flex-wrap gap-2">
              {categoryTabs.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCat(cat)}
                  className={`h-10 rounded-full px-4 text-sm font-bold transition ${
                    selectedCat === cat
                      ? "bg-[var(--ink)] text-[var(--bg)]"
                      : "border border-[var(--line)] bg-[var(--surface)]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </section>

            {/* Daftar Modul Interaktif */}
            <section className="space-y-6">
              {visibleModules.map((mod) => {
                const isDone = completedIds.includes(mod.id);
                const previewUrl = getDrivePreviewUrl(mod.fileUrl);

                return (
                  <article
                    key={mod.id}
                    className="neo-box p-5 sm:p-7 space-y-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--soft)] px-3 py-1 text-xs font-bold">
                            {iconForType(mod.moduleType)}
                            {mod.categoryLabel}
                          </span>
                          <span className="text-xs font-semibold text-[var(--muted)]">
                            {mod.productTitle}
                          </span>
                        </div>
                        <h2 className="text-xl sm:text-2xl font-bold pt-1">
                          {mod.title}
                        </h2>
                        {mod.description && (
                          <p className="text-sm text-[var(--muted)]">
                            {mod.description}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleDone(mod.id)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold border transition ${
                          isDone
                            ? "border-[#1c1a14] bg-[var(--daun)] text-[#1c1a14]"
                            : "border-[var(--line)] bg-[var(--surface)]"
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {isDone ? "Selesai" : "Tandai Selesai"}
                      </button>
                    </div>

                    {/* Konten Interaktif Sesuai Tipe */}
                    {mod.moduleType === "flashcard" ? (
                      <FlashcardDeck mod={mod} />
                    ) : (
                      <div className="space-y-4">
                        {mod.contentData && (
                          <div className="rounded-[16px] bg-[var(--soft)] p-4 text-sm whitespace-pre-line leading-relaxed">
                            {mod.contentData}
                          </div>
                        )}
                        {previewUrl && (
                          <div className="overflow-hidden rounded-[16px] border border-[var(--line)]">
                            <iframe
                              src={previewUrl}
                              title={mod.title}
                              className="h-[420px] w-full"
                              allow="autoplay"
                            />
                          </div>
                        )}
                      </div>
                    )}

                    {/* Tombol File Asli / Cetak PDF */}
                    {mod.fileUrl && (
                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-[var(--line)] pt-4">
                        <span className="text-xs font-semibold text-[var(--muted)]">
                          Ingin mencetak atau menyimpan salinan offline?
                        </span>
                        <a
                          href={mod.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ad-btn ad-btn--sm ad-btn--ic"
                        >
                          <span>Buka / Unduh PDF &amp; Drive</span>
                          <span className="ad-btn__ic" aria-hidden="true">
                            <ExternalLink className="h-3.5 w-3.5" />
                          </span>
                        </a>
                      </div>
                    )}
                  </article>
                );
              })}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
