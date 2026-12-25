import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Lock } from "lucide-react";
import { prisma } from "@/lib/db";
import { formatRupiah } from "@/lib/format";
import { toMediaUrl } from "@/lib/media";
import { Navbar } from "@/components/store/navbar";
import { ProductDetailActions } from "@/components/store/product-detail-actions";

export const revalidate = 60;

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const productRaw = await prisma.product.findFirst({
    where: { slug, isActive: true },
    select: {
      id: true,
      title: true,
      slug: true,
      description: true,
      highlights: true,
      price: true,
      discountPrice: true,
      fileType: true,
      coverUrl: true,
      updatedAt: true,
      category: { select: { name: true } },
    },
  });

  if (!productRaw) {
    notFound();
  }

  const product = {
    ...productRaw,
    coverUrl: toMediaUrl(
      productRaw.coverUrl,
      `/api/media/product/${productRaw.id}`,
      productRaw.updatedAt.getTime()
    ),
  };

  const finalPrice = product.discountPrice ?? product.price;
  const hasDiscount =
    product.discountPrice !== null && product.discountPrice < product.price;
  const highlights = product.highlights
    ? product.highlights.split("|").filter(Boolean)
    : [];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-bold hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Katalog
        </Link>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          {/* Gambar Preview */}
          <div className="md:col-span-6">
            <div className="neo-box overflow-hidden bg-[#fffdf8] p-2 flex items-center justify-center">
              <img
                src={product.coverUrl}
                alt={product.title}
                className="w-full h-auto max-h-[540px] object-contain rounded-[12px]"
              />
            </div>
          </div>

          {/* Info & Tombol Beli */}
          <div className="md:col-span-6 flex flex-col space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-[6px] border-2 border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-0.5 text-xs font-bold">
                {product.category.name}
              </span>
              <span className="rounded-[6px] border-2 border-[#111111] bg-[var(--accent-2)] px-2.5 py-0.5 text-xs font-bold text-[#111111]">
                Format: {product.fileType}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold leading-tight">
              {product.title}
            </h1>

            <div className="neo-box-sm bg-[var(--tint)] p-4">
              {hasDiscount && (
                <p className="text-sm text-[var(--ink-muted)] line-through tabular-nums">
                  {formatRupiah(product.price)}
                </p>
              )}
              <p className="text-3xl font-bold tabular-nums">
                {formatRupiah(finalPrice)}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-xs font-bold text-[var(--ink-muted)]">
                <Lock className="h-3.5 w-3.5" />
                Link akses Google Drive / file terbuka otomatis setelah pembayaran lunas
              </p>
            </div>

            <ProductDetailActions
              product={{
                id: product.id,
                slug: product.slug,
                title: product.title,
                price: product.price,
                discountPrice: product.discountPrice,
                fileType: product.fileType,
                coverUrl: product.coverUrl,
              }}
            />

            <div className="space-y-2 pt-2">
              <h2 className="text-base font-bold">Deskripsi Produk</h2>
              <p className="text-sm leading-relaxed text-[var(--ink-muted)] whitespace-pre-line">
                {product.description}
              </p>
            </div>

            {highlights.length > 0 && (
              <div className="neo-box-sm p-4 space-y-2">
                <h2 className="text-sm font-bold">Yang Kamu Dapatkan:</h2>
                <ul className="space-y-1.5">
                  {highlights.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--success)]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
