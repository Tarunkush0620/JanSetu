"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, Globe, Search, X } from "lucide-react";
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
    const t = window.setTimeout(() => inputRef.current?.focus(), 60);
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
        className={`inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/[0.14] text-white backdrop-blur-md transition hover:border-[#FFB000]/70 hover:bg-white/[0.22] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFB000] ${
          compact
            ? "w-full justify-between px-4 py-2.5 text-sm font-bold"
            : "px-3.5 py-1.5 text-[0.92rem] font-semibold"
        }`}
      >
        <span className="inline-flex items-center gap-1.5">
          <Globe className="h-4 w-4 text-[#FFB000]" aria-hidden="true" />
          <span className="whitespace-nowrap">{currentLanguage.native}</span>
        </span>
        {compact ? (
          <span className="text-[11px] font-medium text-white/70">
            23 langs
          </span>
        ) : null}
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="Choose app language"
          style={{
            background:
              "linear-gradient(160deg, rgba(22,24,62,0.96) 0%, rgba(13,15,40,0.98) 100%)",
            backdropFilter: "blur(24px) saturate(160%)",
            WebkitBackdropFilter: "blur(24px) saturate(160%)",
          }}
          className={`z-[1000] mt-2.5 overflow-hidden rounded-[22px] border border-white/20 p-3 text-white shadow-[0_28px_68px_-18px_rgba(0,0,0,0.72)] ${
            compact
              ? "relative w-full"
              : `absolute top-full w-[min(370px,92vw)] ${
                  align === "right" ? "right-0" : "left-0"
                }`
          }`}
        >
          {/* Search Input */}
          <div className="relative mb-2.5">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/55"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search 23 Indian languages…"
              className="w-full rounded-xl border border-white/15 bg-white/[0.08] py-2 pl-9 pr-8 text-xs font-medium text-white placeholder:text-white/50 focus:border-[#FFB000] focus:outline-none"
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

          {/* 2-Column Language Grid */}
          <div
            role="listbox"
            className="grid max-h-[290px] grid-cols-2 gap-1.5 overflow-y-auto pr-0.5"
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
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition ${
                    active
                      ? "border-[#FFB000]/80 bg-[#FFB000]/20 text-white"
                      : "border-white/[0.07] bg-white/[0.04] text-white/90 hover:border-white/25 hover:bg-white/[0.11]"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate text-[13px] font-bold leading-tight">
                      {lang.native}
                    </div>
                    <div className="truncate text-[10.5px] text-white/60">
                      {lang.name}
                    </div>
                  </div>
                  {active ? (
                    <Check
                      className="h-3.5 w-3.5 shrink-0 text-[#FFB000]"
                      aria-hidden="true"
                    />
                  ) : null}
                </button>
              );
            })}
            {filtered.length === 0 ? (
              <p className="col-span-2 py-6 text-center text-xs text-white/60">
                No language matched &ldquo;{query}&rdquo;
              </p>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
