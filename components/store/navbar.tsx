"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingBag, Sun, Moon, X, Trash2, ArrowRight, Menu, Search } from "lucide-react";
import { useTheme } from "next-themes";
import { useCart } from "@/components/providers";
import { formatRupiah } from "@/lib/format";

export function Navbar() {
  const { items, removeItem, totalAmount, isCartOpen, setIsCartOpen } = useCart();
  const { theme, setTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!isCartOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsCartOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isCartOpen, setIsCartOpen]);

  return (
    <>
      <header className="hdr">
        <div className="wrap hdr__in">
          <Link href="/" className="logo" aria-label="Anugerah Digital, ke atas">
            <span className="logo__sun" aria-hidden="true" />
            <span>anugerah digital</span>
          </Link>

          <nav className="hidden lg:flex nav" aria-label="Utama">
            <a href="/#tentang">Tentang</a>
            <a href="/#kategori">Kategori</a>
            <a href="/#koleksi">Katalog</a>
            <a href="/#proses">Alur Beli</a>
            <a href="/#faq">FAQ</a>
            <Link href="/akses">Cek Pesanan</Link>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div
              className="flex gap-0.5 rounded-full p-0.5 sm:p-1 bg-[var(--surface)]/80 border border-[var(--line)]"
              role="group"
              aria-label="Mode tampilan"
            >
              <button
                type="button"
                onClick={() => setTheme("light")}
                aria-pressed={theme !== "dark"}
                title="Mode terang"
                className={`grid h-7 w-7 sm:h-8 sm:w-8 place-items-center rounded-full transition-colors ${
                  theme !== "dark"
                    ? "bg-[var(--ink)] text-[var(--bg)]"
                    : "text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--soft)]"
                }`}
              >
                <Sun className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </button>
              <button
                type="button"
                onClick={() => setTheme("dark")}
                aria-pressed={theme === "dark"}
                title="Mode gelap"
                className={`grid h-7 w-7 sm:h-8 sm:w-8 place-items-center rounded-full transition-colors ${
                  theme === "dark"
                    ? "bg-[var(--ink)] text-[var(--bg)]"
                    : "text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--soft)]"
                }`}
              >
                <Moon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label={`Keranjang belanja, ${items.length} item`}
              className="hdr-cart"
            >
              <span className="hidden sm:inline">Keranjang</span>
              <span className="hdr-cart__badge" aria-hidden="true">
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>{items.length}</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Buka menu"
              className="grid h-9 w-9 sm:h-10 sm:w-10 place-items-center rounded-full border border-[var(--line)] lg:hidden"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {menuOpen && (
          <div className="lg:hidden mx-3 mt-1 rounded-[22px] bg-[var(--panel)] p-6 text-[var(--on-panel)] shadow-xl">
            <div className="flex flex-col gap-3 text-xl font-bold">
              <a href="/#tentang" onClick={() => setMenuOpen(false)}>
                Tentang
              </a>
              <a href="/#kategori" onClick={() => setMenuOpen(false)}>
                Kategori
              </a>
              <a href="/#koleksi" onClick={() => setMenuOpen(false)}>
                Katalog Produk
              </a>
              <a href="/#proses" onClick={() => setMenuOpen(false)}>
                Alur Beli
              </a>
              <a href="/#faq" onClick={() => setMenuOpen(false)}>
                FAQ
              </a>
              <Link
                href="/akses"
                onClick={() => setMenuOpen(false)}
                className="inline-flex items-center gap-2 text-[var(--kuning)]"
              >
                <Search className="h-4 w-4" />
                Cek Pesanan
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Cart Drawer */}
      {isCartOpen && (
        <div
          className="fixed inset-0 z-[100] flex justify-end bg-black/55 backdrop-blur-[2px]"
          onClick={() => setIsCartOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Keranjang belanja"
        >
          <div
            className="flex h-full w-full max-w-md flex-col border-l border-[var(--line)] bg-[var(--bg)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--line)] bg-[var(--surface)] px-5 py-4">
              <h2 className="text-lg font-bold">
                Keranjang Belanja ({items.length})
              </h2>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                aria-label="Tutup keranjang"
                title="Tutup keranjang"
                className="grid h-10 w-10 place-items-center rounded-full border border-[var(--line)] bg-[var(--soft)] text-[var(--ink)] transition-colors hover:bg-[var(--ink)] hover:text-[var(--bg)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              {items.length === 0 ? (
                <div className="rounded-[18px] border border-[var(--line)] bg-[var(--soft)] p-6 text-center space-y-3">
                  <div>
                    <p className="font-bold">Keranjangmu masih kosong</p>
                    <p className="mt-1 text-sm text-[var(--muted)]">
                      Pilih produk digital dari katalog untuk mulai checkout.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsCartOpen(false)}
                    className="ad-btn ad-btn--sm ad-btn--line mx-auto"
                  >
                    Tutup &amp; Kembali
                  </button>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-3"
                  >
                    <img
                      src={item.coverUrl}
                      alt={item.title}
                      className="h-14 w-16 shrink-0 rounded-[10px] object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold">{item.title}</p>
                      <p className="text-xs font-semibold text-[var(--muted)]">
                        {item.fileType}
                      </p>
                      <p className="mt-0.5 text-sm font-bold tabular-nums">
                        {formatRupiah(item.discountPrice ?? item.price)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Hapus ${item.title}`}
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--soft)] text-[var(--danger)] hover:bg-[var(--danger)] hover:text-white"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="space-y-3 border-t border-[var(--line)] bg-[var(--surface)] p-5">
                <div className="flex items-center justify-between text-base font-bold">
                  <span>Total Bayar</span>
                  <span className="text-xl tabular-nums">
                    {formatRupiah(totalAmount)}
                  </span>
                </div>
                <Link
                  href="/checkout"
                  onClick={() => setIsCartOpen(false)}
                  className="ad-btn ad-btn--ic w-full"
                >
                  <span>Lanjut Checkout</span>
                  <span className="ad-btn__ic" aria-hidden="true">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
