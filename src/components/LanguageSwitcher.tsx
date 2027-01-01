"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Languages, Mic, Search, X } from "lucide-react";
import { APP_LANGUAGES } from "@/lib/languages";
import { useLanguage } from "@/context/LanguageContext";

interface LanguageSwitcherProps {
  compact?: boolean;
  align?: "left" | "right";
  onSelect?: () => void;
}

export function LanguageSwitcher({
  compact = false,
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
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 70);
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
      window.clearTimeout(t);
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
        className={`group inline-flex items-center gap-2 rounded-full border text-white backdrop-blur-md transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFB000] ${
          open
            ? "border-[#FFB000]/80 bg-white/[0.22] shadow-[0_0_0_3px_rgba(255,176,0,0.22)]"
            : "border-white/25 bg-white/[0.12] hover:border-[#FFB000]/65 hover:bg-white/[0.2]"
        } ${
          compact
            ? "w-full justify-between py-2 pl-2 pr-3.5 text-sm font-bold"
            : "py-1.5 pl-1.5 pr-3 text-[0.9rem] font-semibold"
        }`}
      >
        <span className="inline-flex items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#FFD666] to-[#FFB000] text-[#10122B] shadow-[0_4px_12px_-2px_rgba(255,176,0,0.55)] transition-transform duration-200 group-hover:scale-105">
            <Languages className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span className="whitespace-nowrap">{currentLanguage.native}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          {compact ? (
            <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10.5px] font-bold text-[#FFE082]">
              23
            </span>
          ) : null}
          <ChevronDown
            className={`h-3.5 w-3.5 text-white/75 transition-transform duration-200 ${
              open ? "rotate-180 text-[#FFB000]" : ""
            }`}
            aria-hidden="true"
          />
        </span>
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="Choose app language"
          style={{
            background:
              "linear-gradient(160deg, rgba(28,31,86,0.95) 0%, rgba(16,18,48,0.98) 100%)",
            backdropFilter: "blur(26px) saturate(170%)",
            WebkitBackdropFilter: "blur(26px) saturate(170%)",
          }}
          className={`z-[1000] mt-2.5 overflow-hidden rounded-[24px] border border-white/[0.16] text-white shadow-[0_32px_80px_-20px_rgba(8,10,36,0.82),inset_0_1px_0_rgba(255,255,255,0.14)] ${
            compact
              ? "relative w-full"
              : `absolute top-full w-[min(392px,92vw)] ${
                  align === "right" ? "right-0" : "left-0"
                }`
          }`}
        >
          {/* Tricolor Civic Top Accent */}
          <div className="civic-accent-bar h-1 w-full" />

          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FFB000]/20 text-[#FFD666]">
                <Languages className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-sm font-extrabold leading-tight text-white">
                  App Language
                </p>
                <p className="text-[10.5px] font-medium text-[#A9AFD6]">
                  UI + all 4,693 schemes
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full border border-[#FFB000]/35 bg-[#FFB000]/15 px-2.5 py-0.5 text-[10.5px] font-bold text-[#FFD666]">
                23 langs
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close language menu"
                className="flex h-6 w-6 items-center justify-center rounded-full bg-white/[0.08] text-white/70 transition hover:bg-white/[0.16] hover:text-white"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="p-3">
            {/* Refined Search Input */}
            <div className="relative mb-2.5">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A9AFD6]"
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Hindi, Tamil, Bangla…"
                className="w-full rounded-xl border border-white/[0.12] bg-white/[0.07] py-2.5 pl-9 pr-8 text-xs font-medium text-white placeholder:text-white/45 transition focus:border-[#FFB000]/65 focus:bg-white/[0.1] focus:outline-none focus:ring-2 focus:ring-[#FFB000]/18"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/60 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>

            {/* 2-Column Native Script Grid */}
            <div
              role="listbox"
              className="grid max-h-[286px] grid-cols-2 gap-1.5 overflow-y-auto pr-1"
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
                    className={`group/item flex items-center justify-between gap-2 rounded-2xl border p-2 text-left transition-all duration-150 ${
                      active
                        ? "border-[#FFB000]/75 bg-gradient-to-br from-[#FFB000]/22 to-[#2B2BD6]/25 text-white shadow-[0_8px_20px_-10px_rgba(255,176,0,0.45)]"
                        : "border-white/[0.07] bg-white/[0.045] text-white/90 hover:border-[#FFB000]/40 hover:bg-white/[0.1]"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[13px] font-extrabold transition ${
                          active
                            ? "bg-[#FFB000] text-[#10122B] shadow-md shadow-[#FFB000]/40"
                            : "bg-white/[0.1] text-[#C7CEFF] group-hover/item:bg-[#2B2BD6]/55 group-hover/item:text-white"
                        }`}
                      >
                        {lang.glyph}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-[13px] font-bold leading-tight">
                          {lang.native}
                        </div>
                        <div className="truncate text-[10.5px] text-[#A9AFD6]">
                          {lang.name}
                        </div>
                      </div>
                    </div>
                    {active ? (
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#10A574] text-white">
                        <Check className="h-3 w-3" aria-hidden="true" />
                      </span>
                    ) : null}
                  </button>
                );
              })}
              {filtered.length === 0 ? (
                <p className="col-span-2 py-7 text-center text-xs text-[#A9AFD6]">
                  No language matched &ldquo;{query}&rdquo;
                </p>
              ) : null}
            </div>
          </div>

          {/* Voice Tip Footer */}
          <div className="flex items-center gap-2 border-t border-white/[0.08] bg-[#0D0F28]/70 px-4 py-2.5 text-[11px] text-[#B6BDFF]">
            <Mic className="h-3.5 w-3.5 shrink-0 text-[#FFB000]" aria-hidden="true" />
            <span className="truncate">
              Say <strong className="text-white">&ldquo;Hindi mein kar do&rdquo;</strong> to switch by voice
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
