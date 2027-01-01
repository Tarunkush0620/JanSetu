"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Languages, Mic, Search, X } from "lucide-react";
import { APP_LANGUAGES } from "@/lib/languages";
import { useLanguage } from "@/context/LanguageContext";

interface LanguageSwitcherProps {
  compact?: boolean;
  mobileHeader?: boolean;
  align?: "left" | "right";
  onSelect?: () => void;
}

export function LanguageSwitcher({
  compact = false,
  mobileHeader = false,
  align = "right",
  onSelect,
}: LanguageSwitcherProps) {
  const { currentLang, currentLanguage, setLanguage } = useLanguage();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return APP_LANGUAGES;
    return APP_LANGUAGES.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.native.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q) ||
        l.aliases?.some((a) => a.toLowerCase().includes(q))
    );
  }, [query]);

  useEffect(() => {
    if (!mobileHeader) return;
    const onOpenMobileLang = () => setOpen(true);
    window.addEventListener("jansetu:open-mobile-lang", onOpenMobileLang);
    return () => {
      window.removeEventListener("jansetu:open-mobile-lang", onOpenMobileLang);
    };
  }, [mobileHeader]);

  useEffect(() => {
    if (!open) return;
    const isDesktopPointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    const t = isDesktopPointer
      ? window.setTimeout(() => inputRef.current?.focus(), 70)
      : null;
    const onOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    window.addEventListener("keydown", onKey);
    return () => {
      if (t !== null) window.clearTimeout(t);
      document.removeEventListener("mousedown", onOutside);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const handlePick = (code: string) => {
    setLanguage(code);
    setOpen(false);
    setQuery("");
    onSelect?.();
  };

  return (
    <div
      ref={rootRef}
      translate="no"
      className={`notranslate relative ${compact ? "w-full" : "inline-flex"}`}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Change language (current: ${currentLanguage.name})`}
        className={`group inline-flex items-center gap-2 rounded-full border text-white backdrop-blur-md transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
          open
            ? "border-white/45 bg-white/[0.22] shadow-[0_8px_24px_-8px_rgba(10,12,48,0.45)]"
            : "border-white/25 bg-white/[0.12] hover:border-white/45 hover:bg-white/[0.2]"
        } ${
          compact
            ? "w-full justify-between py-2 pl-2 pr-3.5 text-sm font-bold"
            : mobileHeader
              ? "h-11 gap-1.5 pl-1.5 pr-2.5 text-xs font-bold"
              : "py-1.5 pl-1.5 pr-3 text-[0.9rem] font-semibold"
        }`}
      >
        <span className="inline-flex items-center gap-2">
          <span
            className={`flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#FFD666] to-[#FFB000] text-[#10122B] shadow-[0_4px_12px_-2px_rgba(255,176,0,0.45)] transition-transform duration-200 group-hover:scale-105 ${
              mobileHeader ? "h-8 w-8" : "h-7 w-7"
            }`}
          >
            <Languages
              className={mobileHeader ? "h-4 w-4" : "h-3.5 w-3.5"}
              aria-hidden="true"
            />
          </span>
          <span
            className={
              mobileHeader
                ? "hidden max-w-[78px] truncate whitespace-nowrap min-[400px]:inline"
                : "whitespace-nowrap"
            }
          >
            {currentLanguage.native}
          </span>
        </span>
        {mobileHeader ? null : (
          <ChevronDown
            className={`h-3.5 w-3.5 text-white/75 transition-transform duration-200 ${
              open ? "rotate-180 text-[#FFD666]" : ""
            }`}
            aria-hidden="true"
          />
        )}
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="Choose app language"
          style={{
            background:
              "linear-gradient(160deg, rgba(43,43,214,0.74) 0%, rgba(22,24,126,0.72) 100%)",
            backdropFilter: "blur(28px) saturate(175%)",
            WebkitBackdropFilter: "blur(28px) saturate(175%)",
          }}
          className={`z-[1200] flex flex-col overflow-hidden rounded-[28px] border border-white/25 text-white shadow-[0_28px_70px_-16px_rgba(12,14,68,0.55),inset_0_1px_0_rgba(255,255,255,0.22)] transition-all duration-200 ${
            compact || mobileHeader
              ? "fixed left-3 right-3 top-[78px] mx-auto max-h-[calc(100dvh-176px)] max-w-[390px]"
              : `absolute top-full mt-3 w-[min(368px,92vw)] ${
                  align === "right" ? "right-0" : "left-0"
                }`
          }`}
        >
          {/* Minimal Smooth Header */}
          <div className="flex shrink-0 items-center justify-between px-5 pb-3 pt-4">
            <span className="font-display text-[15px] font-extrabold tracking-tight text-white">
              Language
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close language menu"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-white/[0.12] text-white/80 transition hover:bg-white/[0.22] hover:text-white"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex min-h-0 flex-1 flex-col px-4 pb-3.5">
            {/* Soft Pill Search */}
            <div className="relative mb-3 shrink-0">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/65"
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Hindi, Tamil, Bangla…"
                className="w-full rounded-full border border-white/20 bg-white/[0.11] py-2 pl-9 pr-8 text-xs font-medium text-white placeholder:text-white/60 transition focus:border-white/45 focus:bg-white/[0.18] focus:outline-none"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/70 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>

            {/* Smooth Translucent 2-Column List */}
            <div
              role="listbox"
              className="grid max-h-[280px] grid-cols-2 gap-1.5 overflow-y-auto pr-1"
            >
              {filtered.map((lang) => {
                const active = lang.code === currentLang;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => handlePick(lang.code)}
                    className={`group/item flex items-center justify-between gap-2 rounded-2xl px-2.5 py-2 text-left transition-all duration-150 ${
                      active
                        ? "bg-white/[0.22] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]"
                        : "bg-white/[0.06] text-white/92 hover:bg-white/[0.15]"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-[12.5px] font-extrabold transition ${
                          active
                            ? "bg-[#FFB000] text-[#10122B] shadow-sm"
                            : "bg-white/[0.14] text-white/90 group-hover/item:bg-white/[0.22]"
                        }`}
                      >
                        {lang.glyph}
                      </span>
                      <div className="min-w-0">
                        <div
                          className={`truncate text-[13px] font-bold leading-tight ${
                            active ? "text-[#FFE082]" : "text-white"
                          }`}
                        >
                          {lang.native}
                        </div>
                        <div className="truncate text-[10.5px] text-white/65">
                          {lang.name}
                        </div>
                      </div>
                    </div>
                    {active ? (
                      <Check
                        className="h-3.5 w-3.5 shrink-0 text-[#FFE082]"
                        aria-hidden="true"
                      />
                    ) : null}
                  </button>
                );
              })}
              {filtered.length === 0 ? (
                <p className="col-span-2 py-7 text-center text-xs text-white/70">
                  No language matched &ldquo;{query}&rdquo;
                </p>
              ) : null}
            </div>
          </div>

          {/* Subtle Voice Hint Footer */}
          <div className="flex items-center justify-center gap-1.5 border-t border-white/[0.12] bg-white/[0.06] px-4 py-2.5 text-[11px] text-white/80">
            <Mic className="h-3 w-3 shrink-0 text-[#FFD666]" aria-hidden="true" />
            <span className="truncate">
              Or say <strong className="text-white">&ldquo;Hindi mein kar do&rdquo;</strong>
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
