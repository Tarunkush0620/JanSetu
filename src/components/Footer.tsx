import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  AudioWaveform,
  Database,
  Globe,
  MapPin,
  ShieldCheck,
} from "lucide-react";

const EXPLORE_LINKS = [
  { href: "/", label: "Home" },
  { href: "/schemes", label: "All-India Schemes" },
  { href: "/voice", label: "Voice Studio" },
  { href: "/status", label: "Application Status" },
  { href: "/#how", label: "How It Works" },
];

const OFFICIAL_PORTALS = [
  { href: "https://www.myscheme.gov.in/", label: "myScheme Portal" },
  { href: "https://scholarships.gov.in/", label: "National Scholarships" },
  { href: "https://www.digilocker.gov.in/", label: "DigiLocker" },
  { href: "https://dbtbharat.gov.in/", label: "DBT Bharat" },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer
      className="relative overflow-hidden rounded-t-[36px] text-white shadow-[0_-18px_56px_-22px_rgba(43,43,214,0.45)]"
      style={{
        background:
          "linear-gradient(155deg, #2B2BD6 0%, #2020B5 52%, #141578 100%)",
      }}
    >
      {/* Signature Subtle Glow Orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#FFB000]/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-12 h-64 w-80 rounded-full bg-[#5C62FF]/35 blur-3xl"
      />

      <div className="relative z-10 w-full px-6 pb-24 pt-12 md:px-10 md:pb-10 lg:px-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_0.9fr_1.15fr]">
          {/* Brand & Verified Coverage */}
          <div>
            <Link
              href="/"
              translate="no"
              className="notranslate inline-flex items-center gap-2.5 font-display text-2xl font-extrabold tracking-tight text-white"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.16] text-[#FFB000] ring-1 ring-white/25 backdrop-blur-md">
                <AudioWaveform className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>JanSetu</span>
              <span className="text-base font-bold text-[#DCE0FF]">· जनसेतु</span>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#E3E5FF]">
              Aapka haq, aapki bhasha. A voice-first guide to discover and
              understand Central and State government schemes across India in
              your own language.
            </p>

            {/* Real Coverage Pills */}
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.12] px-3 py-1 text-[11.5px] font-semibold text-white backdrop-blur-sm">
                <Database className="h-3.5 w-3.5 text-[#FFD666]" aria-hidden="true" />
                4,693 Schemes
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.12] px-3 py-1 text-[11.5px] font-semibold text-white backdrop-blur-sm">
                <MapPin className="h-3.5 w-3.5 text-[#7CE5BE]" aria-hidden="true" />
                28 States · 8 UTs
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.12] px-3 py-1 text-[11.5px] font-semibold text-white backdrop-blur-sm">
                <Globe className="h-3.5 w-3.5 text-[#FFD666]" aria-hidden="true" />
                23 Languages
              </span>
            </div>
          </div>

          {/* Explore Links */}
          <div>
            <h3 className="font-display text-xs font-extrabold uppercase tracking-[0.14em] text-[#FFD666]">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {EXPLORE_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex items-center font-medium text-[#E8EAFF] transition-all duration-150 hover:translate-x-0.5 hover:text-[#FFD666]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Official Government Portals */}
          <div>
            <h3 className="font-display text-xs font-extrabold uppercase tracking-[0.14em] text-[#FFD666]">
              Official Portals
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {OFFICIAL_PORTALS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-1 font-medium text-[#E8EAFF] transition-colors hover:text-[#FFD666]"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 text-white/60 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#FFD666]"
                      aria-hidden="true"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Frosted Glass Trust & Privacy Card */}
          <div className="h-fit rounded-[24px] border border-white/20 bg-white/[0.11] p-5 shadow-[0_18px_40px_-18px_rgba(10,12,56,0.5)] backdrop-blur-md">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#10A574]/28 text-[#7CE5BE] ring-1 ring-[#7CE5BE]/30">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="text-xs leading-relaxed">
                <p className="font-display text-sm font-bold text-white">
                  Privacy &amp; Verification
                </p>
                <p className="mt-1.5 text-[#E3E5FF]">
                  Application drafts and tracking stay locally in your browser
                  and are never sent to external servers. Always verify final
                  eligibility, deadlines, and submissions on official{" "}
                  <code className="rounded bg-white/[0.16] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-white">
                    .gov.in
                  </code>{" "}
                  portals.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Clean Bottom Bar (padded right on desktop to clear floating Saathi pill) */}
        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-white/15 pt-6 text-xs text-[#DCE0FF] sm:flex-row sm:items-center md:pr-[340px]">
          <p>
            &copy; {year}{" "}
            <span translate="no" className="notranslate font-bold text-white">
              JanSetu
            </span>
            . Open source under the MIT License.
          </p>
          <p className="text-[11.5px] text-[#CFD4FF]">
            Independent citizen-help portal · Not affiliated with any ministry.
          </p>
        </div>
      </div>
    </footer>
  );
}
