"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/store/navbar";
import { useCart } from "@/components/providers";
import { formatRupiah } from "@/lib/format";

export default function CheckoutPage() {
  const { items, totalAmount, clearCart, showToast } = useCart();
  const router = useRouter();

  const [buyerName, setBuyerName] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [buyerWhatsapp, setBuyerWhatsapp] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"transfer" | "qris">("qris");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0 || submitting) return;

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          buyerName,
          buyerEmail,
          buyerWhatsapp,
          paymentMethod,
          productIds: items.map((i) => i.id),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal membuat pesanan");
      }

      clearCart();
      showToast("Pesanan berhasil dibuat!");
      router.push(
        `/akses/${data.order.orderCode}?email=${encodeURIComponent(
          buyerEmail.trim().toLowerCase()
        )}`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-bold hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali Belanja
        </Link>

        <h1 className="text-2xl sm:text-3xl font-bold">Checkout Pesanan</h1>

        {items.length === 0 ? (
          <div className="neo-box p-8 text-center space-y-4">
            <p className="text-lg font-bold">Keranjang belanjamu masih kosong</p>
            <Link
              href="/"
              className="neo-btn inline-flex bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-[#111111]"
            >
              Pilih Produk Digital
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
            {/* Form Pembeli */}
            <form
              onSubmit={handleSubmit}
              className="md:col-span-7 neo-box p-6 space-y-4"
            >
              <h2 className="text-lg font-bold">Data Penerima Akses</h2>

              {error && (
                <div className="rounded-[8px] border-2 border-[var(--border)] bg-[var(--danger)] px-4 py-2.5 text-sm font-bold text-white">
                  {error}
                </div>
              )}

              <div className="space-y-1.5">
                <label className="block text-sm font-bold" htmlFor="buyerName">
                  Nama Lengkap
                </label>
                <input
                  id="buyerName"
                  required
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="Contoh: Budi Santoso"
                  className="w-full rounded-[8px] border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-bold" htmlFor="buyerEmail">
                  Email Aktif (untuk membuka akses file)
                </label>
                <input
                  id="buyerEmail"
                  type="email"
                  required
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmail(e.target.value)}
                  placeholder="budi@email.com"
                  className="w-full rounded-[8px] border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-bold" htmlFor="buyerWa">
                  Nomor WhatsApp
                </label>
                <input
                  id="buyerWa"
                  type="tel"
                  required
                  value={buyerWhatsapp}
                  onChange={(e) => setBuyerWhatsapp(e.target.value)}
                  placeholder="081234567890"
                  className="w-full rounded-[8px] border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                />
              </div>

              <div className="space-y-2 pt-1">
                <span className="block text-sm font-bold">Metode Pembayaran</span>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("qris")}
                    className={`neo-btn px-3 py-2.5 text-sm font-bold ${
                      paymentMethod === "qris"
                        ? "bg-[var(--accent-2)] text-[#111111]"
                        : "bg-[var(--surface)]"
                    }`}
                  >
                    QRIS
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("transfer")}
                    className={`neo-btn px-3 py-2.5 text-sm font-bold ${
                      paymentMethod === "transfer"
                        ? "bg-[var(--accent-2)] text-[#111111]"
                        : "bg-[var(--surface)]"
                    }`}
                  >
                    Transfer Bank
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="neo-btn mt-2 flex w-full items-center justify-center gap-2 bg-[var(--accent)] px-5 py-3 text-base font-bold text-[#111111] disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Membuat Pesanan...
                  </>
                ) : (
                  `Buat Pesanan (${formatRupiah(totalAmount)})`
                )}
              </button>
            </form>

            {/* Ringkasan */}
            <aside className="md:col-span-5 space-y-4">
              <div className="neo-box p-5 space-y-4">
                <h2 className="text-lg font-bold">
                  Ringkasan ({items.length} produk)
                </h2>
                <div className="space-y-3">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start justify-between gap-2 border-b border-dashed border-[var(--border)] pb-2 text-sm"
                    >
                      <span className="font-medium">{item.title}</span>
                      <span className="shrink-0 font-bold tabular-nums">
                        {formatRupiah(item.discountPrice ?? item.price)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between pt-1 text-base font-bold">
                  <span>Total Bayar</span>
                  <span className="text-xl tabular-nums">
                    {formatRupiah(totalAmount)}
                  </span>
                </div>
                <p className="flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--success)]" />
                  Total dihitung ulang di server untuk keamanan transaksi.
                </p>
              </div>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
