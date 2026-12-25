"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface RackItem {
  title: string;
  lead: string;
  imageUrl: string;
  color?: string;
  tone?: string;
  items?: Array<[string, string, string]>;
}

const TONE_HEX: Record<string, string> = {
  "tone-1": "#ff6b3d",
  "tone-2": "#86cdf5",
  "tone-3": "#82d46c",
  "tone-4": "#ffcb3d",
  "tone-5": "#c4a8ff",
  "tone-6": "#ff9fc6",
};

const FALLBACK_COLORS = [
  "#86cdf5",
  "#ff6b3d",
  "#82d46c",
  "#ffcb3d",
  "#c4a8ff",
  "#ff9fc6",
  "#6ee7b7",
  "#fdba74",
];

function getRackBgHex(rack: RackItem, idx: number): string {
  if (rack.color && /^#[0-9a-fA-F]{6}$/.test(rack.color.trim())) {
    return rack.color.trim();
  }
  if (rack.color && TONE_HEX[rack.color]) return TONE_HEX[rack.color];
  if (rack.tone && TONE_HEX[rack.tone]) return TONE_HEX[rack.tone];
  return FALLBACK_COLORS[idx % FALLBACK_COLORS.length];
}

function getContrastInk(hex: string): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return "#1c1a14";
  const r = Number.parseInt(clean.slice(0, 2), 16) / 255;
  const g = Number.parseInt(clean.slice(2, 4), 16) / 255;
  const b = Number.parseInt(clean.slice(4, 6), 16) / 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum < 0.48 ? "#fffdf8" : "#1c1a14";
}

function getBorderColor(inkHex: string): string {
  return inkHex === "#fffdf8"
    ? "rgba(255, 253, 248, 0.26)"
    : "rgba(28, 26, 20, 0.22)";
}

export function RackDeck({
  racks,
  onZoom,
}: {
  racks: RackItem[];
  onZoom: (url: string, title: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const tabListRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const count = racks.length;
  const resolved = useMemo(
    () =>
      racks.map((r, i) => {
        const bg = getRackBgHex(r, i);
        const ink = getContrastInk(bg);
        const border = getBorderColor(ink);
        return { ...r, bg, ink, border };
      }),
    [racks]
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (count <= 1) {
      setProgress(0);
      return;
    }

    let rafId = 0;
    const update = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const hdrHeight = 72;
      const stickyTop = hdrHeight + 12;
      // Total scrollable travel where the sticky deck stays pinned
      const maxScroll = Math.max(1, el.offsetHeight - window.innerHeight + stickyTop);
      const passed = stickyTop - rect.top;
      const raw = Math.max(0, Math.min(1, passed / maxScroll));
      // Reserve final 20% of travel so the last rack stays 100% flush & settled before releasing
      const effective = Math.min(1, raw / 0.8);
      setProgress(effective * (count - 1));
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [count]);

  const activeIdx = Math.max(0, Math.min(count - 1, Math.round(progress)));

  // Auto-scroll active tab pill into view on narrow mobile screens when there are 4+ racks
  useEffect(() => {
    const list = tabListRef.current;
    if (!list || list.scrollWidth <= list.clientWidth + 4) return;
    const activeBtn = list.children[activeIdx] as HTMLElement | undefined;
    if (!activeBtn) return;
    const targetLeft =
      activeBtn.offsetLeft - (list.clientWidth - activeBtn.offsetWidth) / 2;
    list.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
  }, [activeIdx]);

  const scrollToRack = (idx: number) => {
    const clamped = Math.max(0, Math.min(count - 1, idx));
    const el = containerRef.current;
    if (!el || count <= 1) {
      setProgress(clamped);
      return;
    }
    const hdrHeight = 72;
    const stickyTop = hdrHeight + 12;
    const maxScroll = Math.max(1, el.offsetHeight - window.innerHeight + stickyTop);
    const elDocTop = el.getBoundingClientRect().top + window.scrollY;
    const fraction = (clamped / (count - 1)) * 0.8;
    const targetY = elDocTop - stickyTop + fraction * maxScroll;
    window.scrollTo({
      top: Math.max(0, targetY),
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  if (count === 0) return null;

  // Height gives each rack ~58vh of scroll travel plus built-in final settle room
  const outerStyle: React.CSSProperties | undefined =
    count > 1
      ? { minHeight: `calc(100vh + ${(count - 1) * 56}vh)` }
      : undefined;

  return (
    <div ref={containerRef} style={outerStyle} className="relative">
      <div
        className="sticky"
        style={{ top: "calc(var(--hdr) + 12px)" }}
      >
        {/* ONE unified tab row — all tabs aligned symmetrically on one exact line */}
        <div
          ref={tabListRef}
          role="tablist"
          aria-label="Daftar rak utama toko"
          className={`flex items-end gap-1 sm:gap-1.5 ${
            count > 3
              ? "overflow-x-auto pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              : "overflow-hidden"
          }`}
        >
          {resolved.map((rack, idx) => {
            const isActive = activeIdx === idx;
            return (
              <button
                key={`${rack.title}-${idx}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => scrollToRack(idx)}
                title={rack.title}
                style={{
                  backgroundColor: rack.bg,
                  color: rack.ink,
                  zIndex: isActive ? 30 : 10 + idx,
                  flex: count <= 3 ? "1 1 0%" : "1 0 118px",
                }}
                className={`relative flex items-center justify-center rounded-t-[14px] px-2.5 sm:px-4 font-bold transition-all duration-200 cursor-pointer border-0 ${
                  isActive
                    ? "h-[46px] -mb-[1px] shadow-[0_-4px_12px_rgba(0,0,0,0.08)]"
                    : "h-[38px] opacity-85 hover:opacity-100 hover:h-[42px]"
                }`}
              >
                <span
                  className="truncate text-[11.5px] sm:text-[13.5px] lg:text-[14.5px] leading-none"
                  style={{ fontFamily: "var(--display)" }}
                >
                  {rack.title}
                </span>
              </button>
            );
          })}
        </div>

        {/* ONE unified card stack frame — 100% flush top edge, zero peeking strip */}
        <div
          className="relative w-full overflow-hidden rounded-b-[22px] sm:rounded-b-[28px] shadow-[0_12px_32px_rgba(0,0,0,0.12)]"
          style={{
            backgroundColor: resolved[activeIdx]?.bg || resolved[0].bg,
          }}
        >
          {/* Fixed consistent responsive height across all racks so every incoming card covers 100% and fits mobile viewports */}
          <div className="relative h-[min(540px,calc(100svh-185px))] min-h-[420px] sm:h-[420px] lg:h-[460px] w-full">
            {resolved.map((rack, idx) => {
              const delta = idx - progress;

              let translateY = 0;
              let scale = 1;
              let brightness = 1;
              let zIndex = 10 + idx;

              if (reducedMotion) {
                translateY = idx === activeIdx ? 0 : 102;
                zIndex = idx === activeIdx ? 30 : 10;
              } else if (idx === 0) {
                translateY = 0;
                const covered = Math.max(0, Math.min(1, progress));
                scale = 1 - covered * 0.035;
                brightness = 1 - covered * 0.06;
              } else if (delta >= 1) {
                translateY = 102;
              } else if (delta > 0) {
                translateY = delta * 100;
              } else {
                translateY = 0;
                const covered = Math.max(0, Math.min(1, -delta));
                scale = 1 - covered * 0.035;
                brightness = 1 - covered * 0.06;
              }

              const specItems = Array.isArray(rack.items) ? rack.items : [];

              return (
                <article
                  key={`${rack.title}-panel-${idx}`}
                  aria-hidden={idx !== activeIdx}
                  style={{
                    backgroundColor: rack.bg,
                    color: rack.ink,
                    zIndex,
                    transform: `translate3d(0, ${translateY}%, 0) scale(${scale})`,
                    filter: brightness < 0.999 ? `brightness(${brightness})` : undefined,
                    transformOrigin: "center top",
                    willChange: "transform",
                  }}
                  className="absolute inset-0 grid grid-cols-1 grid-rows-[minmax(0,1fr)_auto] md:grid-cols-[minmax(0,1.28fr)_minmax(0,0.88fr)] md:grid-rows-1 gap-3 sm:gap-6 lg:gap-10 p-4 sm:p-7 lg:p-9 items-center transition-[filter] duration-150"
                >
                  {/* Left: enlarged, balanced typography */}
                  <div className="flex h-full min-h-0 flex-col justify-between gap-3 sm:gap-4 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    <div className="space-y-2.5 sm:space-y-3.5">
                      <div className="flex items-center gap-2">
                        <span
                          className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] sm:text-xs font-bold tracking-wide"
                          style={{
                            border: `1.5px solid ${rack.border}`,
                            background: "rgba(255,255,255,0.22)",
                          }}
                        >
                          Rak {String(idx + 1).padStart(2, "0")} /{" "}
                          {String(count).padStart(2, "0")}
                        </span>
                      </div>

                      <h3
                        className="text-[20px] sm:text-[26px] lg:text-[30px] font-bold leading-tight tracking-tight"
                        style={{ fontFamily: "var(--display)" }}
                      >
                        {rack.title}
                      </h3>

                      <p className="text-[14.5px] sm:text-[16px] lg:text-[17.5px] leading-[1.6] font-medium opacity-95">
                        {rack.lead}
                      </p>
                    </div>

                    {specItems.length > 0 && (
                      <ul
                        className="pt-1"
                        style={{ borderTop: `1.5px solid ${rack.border}` }}
                      >
                        {specItems.map(([k, sub, val], sIdx) => (
                          <li
                            key={`${k}-${sIdx}`}
                            className="flex items-center justify-between gap-3 py-2.5 sm:py-3"
                            style={{ borderBottom: `1.5px solid ${rack.border}` }}
                          >
                            <div className="min-w-0">
                              <p className="text-[14.5px] sm:text-[16px] font-bold leading-tight">
                                {k}
                              </p>
                              {sub && (
                                <p className="text-xs sm:text-[13px] opacity-80">
                                  {sub}
                                </p>
                              )}
                            </div>
                            <span
                              className="text-[16px] sm:text-[19px] lg:text-[21px] font-bold whitespace-nowrap"
                              style={{ fontFamily: "var(--display)" }}
                            >
                              {val}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Right: full-bleed crisp square image */}
                  <button
                    type="button"
                    onClick={() => onZoom(rack.imageUrl, rack.title)}
                    aria-label={`Perbesar gambar ${rack.title}`}
                    className="group relative mx-auto w-[176px] sm:w-full sm:max-w-[300px] md:max-w-[340px] lg:max-w-[365px] aspect-square overflow-hidden rounded-[16px] sm:rounded-[22px] bg-white/30 cursor-pointer border-0 p-0 shadow-md shrink-0"
                  >
                    <img
                      src={rack.imageUrl}
                      alt={rack.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                  </button>
                </article>
              );
            })}
          </div>
        </div>

        {/* Sleek navigation bar below the folder deck */}
        {count > 1 && (
          <div className="mt-3 flex items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => scrollToRack(activeIdx - 1)}
              disabled={activeIdx === 0}
              aria-label="Rak sebelumnya"
              className="grid h-8 w-8 place-items-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] transition hover:bg-[var(--soft)] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-1.5">
              {resolved.map((rack, idx) => (
                <button
                  key={`dot-${idx}`}
                  type="button"
                  onClick={() => scrollToRack(idx)}
                  aria-label={`Buka rak ${rack.title}`}
                  style={{
                    backgroundColor: activeIdx === idx ? rack.bg : undefined,
                  }}
                  className={`h-2.5 rounded-full transition-all duration-200 cursor-pointer border border-[var(--line)] ${
                    activeIdx === idx ? "w-7" : "w-2.5 bg-[var(--soft)]"
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => scrollToRack(activeIdx + 1)}
              disabled={activeIdx === count - 1}
              aria-label="Rak berikutnya"
              className="grid h-8 w-8 place-items-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] transition hover:bg-[var(--soft)] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
