"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, ArrowLeft } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Login gagal");
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login gagal");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-bold hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Toko
        </Link>

        <form onSubmit={handleSubmit} className="neo-box p-6 space-y-4">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border-2 border-[#111111] bg-[var(--accent)] text-[#111111]">
              <Lock className="h-4 w-4" />
            </span>
            <div>
              <h1 className="text-xl font-bold">Login Admin Toko</h1>
              <p className="text-xs text-[var(--ink-muted)]">
                Kelola produk digital, link Google Drive &amp; pesanan
              </p>
            </div>
          </div>

          {error && (
            <div className="rounded-[8px] border-2 border-[var(--border)] bg-[var(--danger)] px-3 py-2 text-sm font-bold text-white">
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-sm font-bold" htmlFor="email">
              Email Admin
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Masukkan email admin"
              className="w-full rounded-[8px] border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-sm font-medium"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-bold" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-[8px] border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-sm font-medium"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="neo-btn w-full bg-[var(--accent)] px-4 py-3 font-bold text-[#111111] disabled:opacity-60"
          >
            {loading ? "Memverifikasi..." : "Masuk Dashboard"}
          </button>
        </form>
      </div>
    </div>
  );
}
