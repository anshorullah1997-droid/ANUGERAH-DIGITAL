"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ShoppingBag, Zap } from "lucide-react";
import { useCart } from "@/components/providers";

interface ProductForAction {
  id: string;
  slug: string;
  title: string;
  price: number;
  discountPrice: number | null;
  fileType: string;
  coverUrl: string;
}

export function ProductDetailActions({
  product,
}: {
  product: ProductForAction;
}) {
  const { addItem } = useCart();
  const router = useRouter();

  const handleBuyNow = () => {
    addItem(product);
    router.push("/checkout");
  };

  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <button
        type="button"
        onClick={handleBuyNow}
        className="neo-btn flex-1 inline-flex items-center justify-center gap-2 bg-[var(--accent)] px-5 py-3 text-base font-bold text-[#111111]"
      >
        <Zap className="h-4 w-4" />
        Beli Sekarang
      </button>
      <button
        type="button"
        onClick={() => addItem(product)}
        className="neo-btn inline-flex items-center justify-center gap-2 bg-[var(--surface)] px-5 py-3 text-base font-bold"
      >
        <ShoppingBag className="h-4 w-4" />
        + Keranjang
      </button>
    </div>
  );
}
