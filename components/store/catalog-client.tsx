"use client";

import React, { useEffect, useState } from "react";
import { Search, RotateCcw } from "lucide-react";
import { ProductCard, PublicProduct } from "./product-card";

interface Category {
  id: string;
  name: string;
  slug: string;
}

export function CatalogClient({
  initialCategories,
  initialProducts,
}: {
  initialCategories: Category[];
  initialProducts: PublicProduct[];
}) {
  const [products, setProducts] = useState<PublicProduct[]>(initialProducts);
  const [selectedCategory, setSelectedCategory] = useState("semua");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchFiltered = async (cat: string, q: string) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (cat && cat !== "semua") params.set("category", cat);
      if (q.trim()) params.set("q", q.trim());

      const res = await fetch(`/api/products?${params.toString()}`);
      if (!res.ok) throw new Error("Gagal memuat katalog produk");
      const data = await res.json();
      setProducts(data.products || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (selectedCategory === "semua" && !query.trim()) {
        setProducts(initialProducts);
        return;
      }
      fetchFiltered(selectedCategory, query);
    }, 250);
    return () => clearTimeout(timer);
  }, [selectedCategory, query, initialProducts]);

  const resetFilter = () => {
    setSelectedCategory("semua");
    setQuery("");
    setProducts(initialProducts);
    setError(null);
  };

  return (
    <section className="space-y-6">
      {/* Search + Category Filter */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedCategory("semua")}
            className={`neo-btn shrink-0 px-3.5 py-1.5 text-sm font-bold ${
              selectedCategory === "semua"
                ? "bg-[var(--accent-2)] text-[#111111]"
                : "bg-[var(--surface)] text-[var(--ink)]"
            }`}
          >
            Semua Produk
          </button>
          {initialCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`neo-btn shrink-0 px-3.5 py-1.5 text-sm font-bold ${
                selectedCategory === cat.slug
                  ? "bg-[var(--accent-2)] text-[#111111]"
                  : "bg-[var(--surface)] text-[var(--ink)]"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari e-book, template..."
            className="w-full rounded-[8px] border-2 border-[var(--border)] bg-[var(--surface)] py-2 pr-3 pl-9 text-sm font-medium shadow-[2px_2px_0px_var(--border)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          />
        </div>
      </div>

      {/* State 1: Loading */}
      {loading && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="neo-box h-80 animate-pulse bg-[var(--surface-2)]" />
          ))}
        </div>
      )}

      {/* State 2: Error */}
      {!loading && error && (
        <div className="neo-box bg-[var(--tint)] p-6 text-center space-y-3">
          <p className="font-bold text-[var(--danger)]">{error}</p>
          <button
            type="button"
            onClick={() => fetchFiltered(selectedCategory, query)}
            className="neo-btn inline-flex items-center gap-2 bg-[var(--surface)] px-4 py-2 text-sm font-bold"
          >
            <RotateCcw className="h-4 w-4" />
            Coba Lagi
          </button>
        </div>
      )}

      {/* State 3: Empty */}
      {!loading && !error && products.length === 0 && (
        <div className="neo-box p-10 text-center space-y-3">
          <p className="text-lg font-bold">Produk tidak ditemukan</p>
          <p className="text-sm text-[var(--ink-muted)]">
            Coba ubah kata kunci pencarian atau pilih kategori lain.
          </p>
          <button
            type="button"
            onClick={resetFilter}
            className="neo-btn inline-flex items-center gap-2 bg-[var(--accent-2)] px-4 py-2 text-sm font-bold text-[#111111]"
          >
            Reset Filter
          </button>
        </div>
      )}

      {/* State 4: Data Grid */}
      {!loading && !error && products.length > 0 && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>
      )}
    </section>
  );
}
