"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { ThemeProvider } from "next-themes";

export interface CartItem {
  id: string;
  slug: string;
  title: string;
  price: number;
  discountPrice: number | null;
  fileType: string;
  coverUrl: string;
}

interface ToastItem {
  id: string;
  message: string;
  type: "success" | "error";
}

interface CartContextValue {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  totalAmount: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  showToast: (message: string, type?: "success" | "error") => void;
}

const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = "toko_digital_cart_v1";

export function Providers({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setItems(JSON.parse(saved));
      }
    } catch {
      // Abaikan jika localStorage tidak tersedia
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Abaikan
    }
  }, [items, hydrated]);

  const showToast = (message: string, type: "success" | "error" = "success") => {
    const id = Math.random().toString(36).slice(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  const addItem = (item: CartItem) => {
    setItems((prev) => {
      if (prev.some((p) => p.id === item.id)) {
        showToast("Produk sudah ada di keranjang", "success");
        return prev;
      }
      showToast(`"${item.title}" ditambahkan ke keranjang!`);
      return [...prev, item];
    });
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((p) => p.id !== id));
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalAmount = items.reduce(
    (sum, item) => sum + (item.discountPrice ?? item.price),
    0
  );

  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <CartContext.Provider
        value={{
          items,
          addItem,
          removeItem,
          clearCart,
          totalAmount,
          isCartOpen,
          setIsCartOpen,
          showToast,
        }}
      >
        {children}
        {/* Toast Stack */}
        <div
          aria-live="polite"
          className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full px-4 sm:px-0 pointer-events-none"
        >
          {toasts.map((t) => (
            <div
              key={t.id}
              style={{
                backgroundColor: t.type === "error" ? "#dc2626" : "#ffcb3d",
                color: t.type === "error" ? "#ffffff" : "#1c1a14",
                border: "2px solid #1c1a14",
                boxShadow: "0 3px 0 #1c1a14",
              }}
              className="pointer-events-auto rounded-[14px] px-4 py-3 text-sm font-bold flex items-center justify-between"
            >
              <span>{t.message}</span>
            </div>
          ))}
        </div>
      </CartContext.Provider>
    </ThemeProvider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart harus digunakan di dalam Providers");
  }
  return ctx;
}
