"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Lock,
  MessageCircle,
  RefreshCw,
  Send,
  XCircle,
} from "lucide-react";
import { Navbar } from "@/components/store/navbar";
import { useCart } from "@/components/providers";
import { formatRupiah, formatTanggal } from "@/lib/format";

interface OrderDetailResponse {
  order: {
    orderCode: string;
    buyerName: string;
    buyerEmailMasked: string;
    totalAmount: number;
    paymentMethod: string;
    paymentStatus: string;
    proofUrl: string | null;
    paidAt: string | null;
    createdAt: string;
    paymentInfo: string;
    qrisImageUrl?: string;
    whatsappAdmin?: string;
    brandName?: string;
  };
  requiresEmailVerification: boolean;
  accessToken?: string | null;
  items: Array<{
    id: string;
    title: string;
    price: number;
    fileType: string;
    deliveryType: string;
    coverUrl: string;
    accessUrl: string | null;
  }>;
}

export default function OrderAccessPage() {
  const params = useParams<{ code: string }>();
  const searchParams = useSearchParams();
  const { showToast } = useCart();

  const [emailInput, setEmailInput] = useState(searchParams.get("email") || "");
  const [data, setData] = useState<OrderDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [proofInput, setProofInput] = useState("");
  const [submittingProof, setSubmittingProof] = useState(false);

  const fetchOrder = useCallback(
    async (emailToCheck?: string) => {
      setLoading(true);
      setError(null);
      try {
        const query = emailToCheck
          ? `?email=${encodeURIComponent(emailToCheck.trim().toLowerCase())}`
          : "";
        const res = await fetch(`/api/orders/${params.code}${query}`);
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json.error || "Pesanan tidak ditemukan");
        }
        setData(json);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Gagal memuat pesanan");
      } finally {
        setLoading(false);
      }
    },
    [params.code]
  );

  useEffect(() => {
    fetchOrder(searchParams.get("email") || "");
  }, [fetchOrder, searchParams]);

  const handleSubmitProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!proofInput.trim() || submittingProof) return;
    setSubmittingProof(true);
    try {
      const res = await fetch(`/api/orders/${params.code}/proof`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ proofUrl: proofInput }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Gagal kirim bukti");
      showToast("Bukti pembayaran terkirim! Menunggu verifikasi admin.");
      fetchOrder(emailInput);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal kirim bukti",
        "error"
      );
    } finally {
      setSubmittingProof(false);
    }
  };

  const statusBadge = (status: string) => {
    if (status === "paid") {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-[6px] border-2 border-[#111111] bg-[#86efac] px-3 py-1 text-xs font-bold text-[#111111]">
          <CheckCircle2 className="h-4 w-4" />
          LUNAS — Akses Terbuka
        </span>
      );
    }
    if (status === "waiting_verification") {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-[6px] border-2 border-[#111111] bg-[var(--accent-2)] px-3 py-1 text-xs font-bold text-[#111111]">
          <Clock className="h-4 w-4" />
          Menunggu Verifikasi Admin
        </span>
      );
    }
    if (status === "cancelled") {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-[6px] border-2 border-[#111111] bg-[var(--danger)] px-3 py-1 text-xs font-bold text-white">
          <XCircle className="h-4 w-4" />
          Dibatalkan
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded-[6px] border-2 border-[#111111] bg-[var(--surface-2)] px-3 py-1 text-xs font-bold">
        <Clock className="h-4 w-4" />
        Menunggu Pembayaran
      </span>
    );
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 space-y-6">
        {loading && (
          <div className="neo-box h-64 animate-pulse bg-[var(--surface-2)]" />
        )}

        {!loading && error && (
          <div className="neo-box p-8 text-center space-y-4">
            <p className="text-lg font-bold text-[var(--danger)]">{error}</p>
            <Link
              href="/akses"
              className="neo-btn inline-flex bg-[var(--surface)] px-4 py-2 text-sm font-bold"
            >
              Cari Kode Pesanan Lain
            </Link>
          </div>
        )}

        {!loading && data && (
          <>
            {/* Header Pesanan */}
            <section className="neo-box p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase text-[var(--ink-muted)]">
                    Kode Pesanan
                  </p>
                  <h1 className="text-2xl font-bold">{data.order.orderCode}</h1>
                </div>
                {statusBadge(data.order.paymentStatus)}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border-t-2 border-dashed border-[var(--border)] pt-4 text-sm">
                <div>
                  <p className="text-xs text-[var(--ink-muted)]">Pembeli</p>
                  <p className="font-bold">{data.order.buyerName}</p>
                  <p className="text-xs text-[var(--ink-muted)]">
                    {data.order.buyerEmailMasked}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[var(--ink-muted)]">Total Tagihan</p>
                  <p className="text-lg font-bold tabular-nums">
                    {formatRupiah(data.order.totalAmount)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[var(--ink-muted)]">Tanggal Order</p>
                  <p className="font-bold">{formatTanggal(data.order.createdAt)}</p>
                </div>
              </div>
            </section>

            {/* Instruksi Bayar & Konfirmasi (Jika Pending) */}
            {data.order.paymentStatus === "pending" && (() => {
              let waDigits = (data.order.whatsappAdmin || "").replace(/\D/g, "");
              if (waDigits.startsWith("0")) waDigits = `62${waDigits.slice(1)}`;
              const waText = `Halo Admin ${data.order.brandName || "Anugerah Digital"}, saya sudah melakukan pembayaran untuk pesanan ${data.order.orderCode} atas nama ${data.order.buyerName} sebesar ${formatRupiah(data.order.totalAmount)}. Mohon diverifikasi dan dikirimkan link akses produknya ya. Terima kasih!`;
              const waUrl = waDigits
                ? `https://wa.me/${waDigits}?text=${encodeURIComponent(waText)}`
                : "";

              return (
                <section className="neo-box bg-[var(--tint)] p-5 sm:p-6 space-y-4">
                  <h2 className="text-lg font-bold">
                    1. Selesaikan Pembayaran ({data.order.paymentMethod.toUpperCase()})
                  </h2>

                  <div className="neo-box-sm p-4 text-sm font-bold whitespace-pre-line">
                    {data.order.paymentInfo}
                  </div>

                  {data.order.qrisImageUrl && (
                    <div className="neo-box-sm bg-white p-4 flex flex-col items-center gap-2 text-[#111111]">
                      <span className="rounded-full bg-[var(--kuning)] px-3 py-0.5 text-xs font-bold">
                        Scan QRIS untuk Membayar
                      </span>
                      <img
                        src={data.order.qrisImageUrl}
                        alt="QRIS Pembayaran"
                        className="w-full max-w-[260px] rounded-[12px] border border-black/15 object-contain bg-white"
                      />
                      <p className="text-xs font-medium text-center text-[#4a4a4a]">
                        Scan langsung atau screenshot QRIS ini, lalu bayar tepat{" "}
                        <strong>{formatRupiah(data.order.totalAmount)}</strong>.
                      </p>
                    </div>
                  )}

                  <form onSubmit={handleSubmitProof} className="space-y-3 pt-2">
                    <label className="block text-sm font-bold" htmlFor="proof">
                      2. Kirim Bukti Transfer (Nama Pengirim &amp; Jam Transfer / Link Screenshot)
                    </label>
                    <input
                      id="proof"
                      required
                      value={proofInput}
                      onChange={(e) => setProofInput(e.target.value)}
                      placeholder="Contoh: Transfer QRIS a.n. Budi jam 13:10"
                      className="w-full rounded-[8px] border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="submit"
                        disabled={submittingProof}
                        className="neo-btn inline-flex items-center gap-2 bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-[#111111]"
                      >
                        <Send className="h-4 w-4" />
                        {submittingProof ? "Mengirim..." : "Konfirmasi di Web"}
                      </button>
                      {waUrl && (
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="neo-btn inline-flex items-center gap-2 bg-[#25D366] px-5 py-2.5 text-sm font-bold text-[#111111]"
                        >
                          <MessageCircle className="h-4 w-4" />
                          Konfirmasi via WhatsApp
                        </a>
                      )}
                    </div>
                  </form>
                </section>
              );
            })()}

            {/* Menunggu Verifikasi */}
            {data.order.paymentStatus === "waiting_verification" && (() => {
              let waDigits = (data.order.whatsappAdmin || "").replace(/\D/g, "");
              if (waDigits.startsWith("0")) waDigits = `62${waDigits.slice(1)}`;
              const waText = `Halo Admin ${data.order.brandName || "Anugerah Digital"}, saya sudah konfirmasi pembayaran pesanan ${data.order.orderCode} (${data.order.buyerName} - ${formatRupiah(data.order.totalAmount)}). Mohon dicek & kirim link aksesnya ya!`;
              const waUrl = waDigits
                ? `https://wa.me/${waDigits}?text=${encodeURIComponent(waText)}`
                : "";

              return (
                <section className="neo-box bg-[var(--surface)] p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h2 className="text-base font-bold">
                      Bukti pembayaran sudah diterima!
                    </h2>
                    <p className="text-sm text-[var(--ink-muted)]">
                      Admin sedang memverifikasi pembayaranmu. Kamu juga bisa
                      konfirmasi lewat WhatsApp agar link akses lebih cepat dikirim.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 shrink-0">
                    {waUrl && (
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="neo-btn inline-flex items-center gap-1.5 bg-[#25D366] px-4 py-2 text-sm font-bold text-[#111111]"
                      >
                        <MessageCircle className="h-4 w-4" />
                        Chat Admin WA
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => fetchOrder(emailInput)}
                      className="neo-btn inline-flex items-center gap-1.5 bg-[var(--accent-2)] px-4 py-2 text-sm font-bold text-[#111111]"
                    >
                      <RefreshCw className="h-4 w-4" />
                      Cek Status
                    </button>
                  </div>
                </section>
              );
            })()}

            {/* Verifikasi Email jika Lunas tapi belum bawa parameter email */}
            {data.requiresEmailVerification && (
              <section className="neo-box bg-[var(--accent-2)] p-6 space-y-3 text-[#111111]">
                <h2 className="flex items-center gap-2 text-lg font-bold">
                  <Lock className="h-5 w-5" />
                  Verifikasi Email untuk Membuka File
                </h2>
                <p className="text-sm font-medium">
                  Pesanan sudah lunas. Masukkan email yang kamu pakai saat checkout
                  agar link Google Drive / file produk bisa dibuka.
                </p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="Masukkan email pembelianmu..."
                    className="flex-1 rounded-[8px] border-2 border-[#111111] bg-white px-3 py-2 text-sm font-medium text-[#111111]"
                  />
                  <button
                    type="button"
                    onClick={() => fetchOrder(emailInput)}
                    className="neo-btn bg-[var(--accent)] px-4 py-2 text-sm font-bold text-[#111111]"
                  >
                    Buka Akses
                  </button>
                </div>
              </section>
            )}

            {/* Tombol Buka Ruang Belajar Interaktif via Token */}
            {data.accessToken && (
              <section className="panel-dark p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <span
                    className="tag"
                    style={{ "--t": "var(--kuning)" } as React.CSSProperties}
                  >
                    Akses Token Siap
                  </span>
                  <h2 className="text-xl font-bold">
                    Buka Ruang Belajar &amp; Koleksi Interaktif
                  </h2>
                  <p className="text-sm text-[var(--panel-muted)]">
                    Nikmati tampilan modul terkelompok (Worksheet, Kartu Flash
                    interaktif, &amp; Panduan) yang lebih rapi dari sekadar PDF.
                  </p>
                </div>
                <Link
                  href={`/ruang/${data.accessToken}`}
                  className="ad-btn ad-btn--light ad-btn--ic shrink-0"
                >
                  <span>Masuk ke Ruang Materi</span>
                  <span className="ad-btn__ic" aria-hidden="true">
                    <ExternalLink className="h-4 w-4" />
                  </span>
                </Link>
              </section>
            )}

            {/* Daftar Produk & Tombol Akses */}
            <section className="space-y-3">
              <h2 className="text-lg font-bold">Daftar Produk Digital</h2>
              <div className="space-y-3">
                {data.items.map((item) => (
                  <div
                    key={item.id}
                    className="neo-box-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={item.coverUrl}
                        alt={item.title}
                        className="h-14 w-16 shrink-0 rounded-[6px] border-2 border-[var(--border)] object-cover"
                      />
                      <div>
                        <span className="inline-block rounded-[4px] border border-[var(--border)] bg-[var(--surface-2)] px-2 py-0.5 text-[11px] font-bold">
                          {item.fileType}
                        </span>
                        <p className="mt-1 font-bold">{item.title}</p>
                        <p className="text-xs font-bold tabular-nums text-[var(--ink-muted)]">
                          {formatRupiah(item.price)}
                        </p>
                      </div>
                    </div>

                    {item.accessUrl ? (
                      <a
                        href={item.accessUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="neo-btn inline-flex items-center justify-center gap-2 bg-[#86efac] px-4 py-2.5 text-sm font-bold text-[#111111]"
                      >
                        Buka / Unduh File
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-[8px] border-2 border-dashed border-[var(--border)] px-3 py-2 text-xs font-bold text-[var(--ink-muted)]">
                        <Lock className="h-3.5 w-3.5" />
                        Terkunci sampai lunas
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
