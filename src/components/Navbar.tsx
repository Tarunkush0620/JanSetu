"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AudioWaveform, ChevronDown, Languages, Menu, Mic, X } from "lucide-react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useLanguage } from "@/context/LanguageContext";

const NAV_ITEMS = [
  { href: "/#how", label: "How it works", mobileLabel: "How it works", match: "/__how" },
  { href: "/#schemes", label: "Schemes", mobileLabel: "Featured Schemes", match: "/__schemes" },
  { href: "/schemes", label: "All India", mobileLabel: "All India", match: "/schemes", badge: "4,693" },
  { href: "/#apply", label: "Apply", mobileLabel: "Quick Apply", match: "/apply" },
  { href: "/status", label: "Status", mobileLabel: "Track Status", match: "/status" },
  { href: "/voice", label: "Voice Brain", mobileLabel: "Voice Brain", match: "/voice" },
];

export function Navbar() {
  const pathname = usePathname();
  const { currentLanguage } = useLanguage();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#2B2BD6] text-white">
        <div
          className="flex w-full items-center justify-between gap-4 pt-[22px] pb-3.5"
          style={{ paddingLeft: "clamp(24px, 4.5vw, 72px)", paddingRight: "clamp(24px, 4.5vw, 72px)" }}
        >
          <Link
            href="/"
            translate="no"
            className="notranslate flex items-center gap-[11px] font-display text-[1.9rem] font-extrabold leading-[1.6] tracking-[-0.03em] text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFB000]"
            aria-label="JanSetu Home"
          >
            <AudioWaveform className="h-8 w-8 shrink-0 text-white" aria-hidden="true" />
            <span>JanSetu</span>
          </Link>

          <nav
            className="hidden items-center gap-6 font-semibold md:flex lg:gap-7"
            aria-label="Main navigation"
          >
            {NAV_ITEMS.map(({ href, label, match }) => {
              const active =
                match.startsWith("/__") ? false : pathname.startsWith(match);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`relative whitespace-nowrap text-[1.06rem] transition-colors duration-150 ${
                    active
                      ? "text-[#FFB000] after:absolute after:-bottom-1.5 after:left-1/2 after:h-1 after:w-5 after:-translate-x-1/2 after:rounded-full after:bg-[#FFB000]"
                      : "text-white hover:text-[#FFB000]"
                  }`}
                >
                  {label}
                </Link>
              );
            })}
            <LanguageSwitcher />
          </nav>

          <div className="flex items-center gap-2 md:hidden">
            <LanguageSwitcher mobileHeader />
            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-[14px] border border-white/25 bg-white/15 text-white hover:bg-white/25"
              onClick={() => setOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={open}
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Soft Blurred Scrim */}
      <div
        onClick={() => setOpen(false)}
        aria-hidden="true"
        className={`fixed inset-0 z-[998] bg-[#0D0E22]/35 backdrop-blur-[5px] transition-opacity duration-300 md:hidden ${
          open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* Clean Frosted-Glass Ultramarine Side Panel */}
      <aside
        aria-label="Mobile navigation"
        aria-hidden={!open}
        style={{
          background:
            "linear-gradient(165deg, rgba(43,43,214,0.78) 0%, rgba(22,24,118,0.74) 100%)",
          backdropFilter: "blur(26px) saturate(160%)",
          WebkitBackdropFilter: "blur(26px) saturate(160%)",
        }}
        className={`fixed inset-y-0 right-0 z-[999] flex h-[100dvh] w-[min(300px,82vw)] flex-col overflow-y-auto rounded-l-[28px] border-l border-white/25 px-5 pb-24 pt-5 text-white shadow-[-18px_0_50px_rgba(10,12,48,0.42)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] md:hidden ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="mb-3 flex items-center justify-between border-b border-white/15 pb-5 pt-1">
          <Link
            href="/"
            translate="no"
            onClick={() => setOpen(false)}
            className="notranslate flex items-center gap-2.5 font-display text-[1.4rem] font-extrabold"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-[#FFB000]">
              <AudioWaveform className="h-5 w-5" />
            </span>
            <span>JanSetu</span>
          </Link>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/15 text-white transition hover:bg-white/25"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-0.5 pt-1">
          {NAV_ITEMS.filter((x) => x.match !== "/voice").map(
            ({ href, mobileLabel, match, badge }) => {
              const active =
                match.startsWith("/__") ? false : pathname.startsWith(match);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center justify-between rounded-2xl px-3.5 py-3.5 font-display text-[1.18rem] font-bold tracking-tight transition-all ${
                    active
                      ? "bg-white/20 text-[#FFB000]"
                      : "text-white/95 hover:translate-x-1 hover:bg-white/15 hover:text-[#FFB000]"
                  }`}
                >
                  <span>{mobileLabel}</span>
                  {badge ? (
                    <span className="rounded-full bg-[#FFB000]/20 px-2.5 py-0.5 font-sans text-[11px] font-bold text-[#FFE082]">
                      {badge}
                    </span>
                  ) : null}
                </Link>
              );
            }
          )}
        </nav>

        <div className="mt-3 border-t border-white/15 pt-3.5">
          <button
            type="button"
            translate="no"
            onClick={() => {
              setOpen(false);
              window.setTimeout(() => {
                window.dispatchEvent(new CustomEvent("jansetu:open-mobile-lang"));
              }, 160);
            }}
            className="notranslate flex w-full items-center justify-between rounded-full border border-white/25 bg-white/[0.13] py-2 pl-2 pr-3.5 text-sm font-bold text-white transition hover:border-white/45 hover:bg-white/[0.2]"
          >
            <span className="inline-flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#FFD666] to-[#FFB000] text-[#10122B]">
                <Languages className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span>{currentLanguage.native}</span>
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-white/75" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-3.5 border-t border-white/15 pt-4">
          <Link
            href="/voice"
            onClick={() => setOpen(false)}
            className="flex items-center justify-center gap-2 rounded-full bg-[#FFB000] px-5 py-3.5 text-sm font-bold text-[#10122B] shadow-[0_12px_28px_-10px_rgba(255,176,0,0.55)] transition active:scale-[0.97]"
          >
            <Mic className="h-4.5 w-4.5" />
            <span>Voice Brain (Live)</span>
          </Link>
          <p className="pt-3 text-center text-[11.5px] text-white/70">
            English · हिन्दी · Hinglish · 60+
          </p>
        </div>
      </aside>
    </>
  );
}
