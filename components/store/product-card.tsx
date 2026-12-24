"use client";

import React from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Plus, Check } from "lucide-react";
import { useCart } from "@/components/providers";
import { formatRupiah } from "@/lib/format";

export interface PublicProduct {
  id: string;
  title: string;
  slug: string;
  description: string;
  price: number;
  discountPrice: number | null;
  fileType: string;
  coverUrl: string;
  category: {
    id: string;
    name: string;
    slug: string;
  };
}

export function ProductCard({
  product,
  index = 0,
}: {
  product: PublicProduct;
  index?: number;
}) {
  const { items, addItem } = useCart();
  const inCart = items.some((i) => i.id === product.id);
  const finalPrice = product.discountPrice ?? product.price;
  const hasDiscount =
    product.discountPrice !== null && product.discountPrice < product.price;

  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, delay: Math.min(index * 0.04, 0.24) }}
      className="neo-box flex flex-col overflow-hidden"
    >
      <Link href={`/produk/${product.slug}`} className="relative block aspect-[16/10] border-b-2 border-[var(--border)] bg-[var(--surface-2)] overflow-hidden">
        <img
          src={product.coverUrl}
          alt={product.title}
          className="h-full w-full object-cover transition-transform duration-200 hover:scale-105"
        />
        <span className="absolute top-3 left-3 rounded-[6px] border-2 border-[#111111] bg-[var(--accent-2)] px-2.5 py-0.5 text-xs font-bold text-[#111111] shadow-[2px_2px_0px_#111111]">
          {product.fileType}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <span className="text-xs font-bold uppercase tracking-wide text-[var(--ink-muted)]">
          {product.category.name}
        </span>

        <Link href={`/produk/${product.slug}`} className="mt-1 block">
          <h3 className="line-clamp-2 text-base font-bold leading-snug hover:underline">
            {product.title}
          </h3>
        </Link>

        <p className="mt-2 line-clamp-2 text-sm text-[var(--ink-muted)]">
          {product.description}
        </p>

        <div className="mt-auto pt-4 flex items-end justify-between gap-2">
          <div>
            {hasDiscount && (
              <p className="text-xs text-[var(--ink-muted)] line-through tabular-nums">
                {formatRupiah(product.price)}
              </p>
            )}
            <p className="text-lg font-bold tabular-nums">
              {formatRupiah(finalPrice)}
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              addItem({
                id: product.id,
                slug: product.slug,
                title: product.title,
                price: product.price,
                discountPrice: product.discountPrice,
                fileType: product.fileType,
                coverUrl: product.coverUrl,
              })
            }
            className={`neo-btn inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold ${
              inCart
                ? "bg-[var(--surface-2)] text-[var(--ink)]"
                : "bg-[var(--accent)] text-[#111111]"
            }`}
          >
            {inCart ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Di Keranjang
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" />
                Keranjang
              </>
            )}
          </button>
        </div>
      </div>
    </motion.article>
  );
}
