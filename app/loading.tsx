import React from "react";

export default function Loading() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg)] px-4">
      <div className="flex flex-col items-center gap-5 rounded-[28px] border-2 border-[#1c1a14] bg-[var(--surface)] px-8 py-7 shadow-[0_6px_0_#1c1a14]">
        <div className="relative flex h-20 w-20 items-center justify-center">
          <span className="absolute inset-0 rounded-full border-4 border-[var(--kuning)] border-t-[var(--tomat)] animate-spin" />
          <img
            src="/logo.png"
            alt="Anugerah Digital"
            width={56}
            height={56}
            decoding="sync"
            loading="eager"
            className="h-14 w-14 rounded-full object-contain"
          />
        </div>
        <div className="text-center space-y-1">
          <p
            className="text-lg font-extrabold tracking-tight"
            style={{ fontFamily: "var(--display)" }}
          >
            Anugerah Digital
          </p>
          <p className="text-xs font-semibold text-[var(--muted)] animate-pulse">
            Menyiapkan etalase produk terbaikmu...
          </p>
        </div>
      </div>
    </div>
  );
}
