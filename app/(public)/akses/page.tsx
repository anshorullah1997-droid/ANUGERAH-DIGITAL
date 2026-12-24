"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Navbar } from "@/components/store/navbar";

export default function CekPesananPage() {
  const [orderCode, setOrderCode] = useState("");
  const [email, setEmail] = useState("");
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderCode.trim()) return;
    const params = email.trim()
      ? `?email=${encodeURIComponent(email.trim().toLowerCase())}`
      : "";
    router.push(`/akses/${encodeURIComponent(orderCode.trim())}${params}`);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="mx-auto w-full max-w-md flex-1 px-4 py-12">
        <form onSubmit={handleSubmit} className="neo-box p-6 space-y-4">
          <h1 className="text-2xl font-bold">Cek &amp; Akses Pesanan</h1>
          <p className="text-sm text-[var(--ink-muted)]">
            Masukkan kode pesanan dan email yang kamu pakai saat checkout untuk
            melihat status atau mengunduh produk digitalmu.
          </p>

          <div className="space-y-1.5">
            <label className="block text-sm font-bold" htmlFor="code">
              Kode Pesanan
            </label>
            <input
              id="code"
              required
              value={orderCode}
              onChange={(e) => setOrderCode(e.target.value)}
              placeholder="Contoh: ORD-261224-ABCD"
              className="w-full rounded-[8px] border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-sm font-bold uppercase focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-bold" htmlFor="email">
              Email Pembeli
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="budi@email.com"
              className="w-full rounded-[8px] border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            />
          </div>

          <button
            type="submit"
            className="neo-btn flex w-full items-center justify-center gap-2 bg-[var(--accent)] px-4 py-3 font-bold text-[#111111]"
          >
            <Search className="h-4 w-4" />
            Buka Portal Pesanan
          </button>
        </form>
      </main>
    </div>
  );
}
