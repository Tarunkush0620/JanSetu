"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AudioWaveform, Menu, Mic, X } from "lucide-react";

const NAV_ITEMS = [
  { href: "/#how", label: "How it works", match: "/__how" },
  { href: "/schemes", label: "All India", match: "/schemes", badge: "4,693" },
  { href: "/#apply", label: "Apply", match: "/apply" },
  { href: "/status", label: "Track Status", match: "/status" },
  { href: "/voice", label: "Voice Brain", match: "/voice" },
];

export function Navbar() {
  const pathname = usePathname();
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
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#2B2BD6] text-white">
        <div className="mx-auto flex w-full max-w-none items-center justify-between px-6 py-3.5 md:px-10 lg:px-14">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-lg font-display text-[1.85rem] font-extrabold tracking-tight text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFB000]"
            aria-label="JanSetu Home"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-[#FFB000]">
              <AudioWaveform className="h-7 w-7" />
            </span>
            <span>JanSetu</span>
          </Link>

          <nav
            className="hidden items-center gap-2 md:flex"
            aria-label="Main navigation"
          >
            {NAV_ITEMS.map(({ href, label, match }) => {
              const active =
                match.startsWith("/__") ? false : pathname.startsWith(match);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`rounded-full px-4 py-2.5 text-[1.05rem] font-semibold transition ${
                    active
                      ? "bg-[#FFB000] text-[#10122B]"
                      : "text-white/95 hover:bg-white/15 hover:text-[#FFB000]"
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white">
              <Mic className="h-3.5 w-3.5 animate-pulse text-[#FFB000]" />
              Saathi · Voqalize
            </span>
          </div>

          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/25 bg-white/15 text-white hover:bg-white/25 md:hidden"
            onClick={() => setOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={open}
          >
            <Menu className="h-5 w-5" />
          </button>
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
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 font-display text-[1.4rem] font-extrabold"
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
            ({ href, label, match, badge }) => {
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
                  <span>{label}</span>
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

        <div className="mt-4 border-t border-white/15 pt-4">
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
