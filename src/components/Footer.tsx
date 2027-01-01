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
    <footer className="relative overflow-hidden border-t border-white/[0.08] bg-[#090B1F] text-[#DCE0FF]">
      {/* Subtle Civic Tricolor Top Strip */}
      <div className="civic-accent-bar h-1 w-full" aria-hidden="true" />

      {/* Soft Ultramarine Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/4 h-64 w-96 rounded-full bg-[#2B2BD6]/15 blur-3xl"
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
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#2B2BD6] to-[#1B1C8A] text-[#FFB000] shadow-lg shadow-[#2B2BD6]/35">
                <AudioWaveform className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>JanSetu</span>
              <span className="text-base font-bold text-[#9DA3CC]">· जनसेतु</span>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#A8AED4]">
              Aapka haq, aapki bhasha. A voice-first guide to discover and
              understand Central and State government schemes across India in
              your own language.
            </p>

            {/* Real Coverage Pills */}
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.05] px-3 py-1 text-[11.5px] font-semibold text-[#DCE0FF]">
                <Database className="h-3.5 w-3.5 text-[#FFB000]" aria-hidden="true" />
                4,693 Schemes
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.05] px-3 py-1 text-[11.5px] font-semibold text-[#DCE0FF]">
                <MapPin className="h-3.5 w-3.5 text-[#34D399]" aria-hidden="true" />
                28 States · 8 UTs
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.05] px-3 py-1 text-[11.5px] font-semibold text-[#DCE0FF]">
                <Globe className="h-3.5 w-3.5 text-[#8E96FF]" aria-hidden="true" />
                23 Languages
              </span>
            </div>
          </div>

          {/* Explore Links */}
          <div>
            <h3 className="font-display text-xs font-extrabold uppercase tracking-[0.14em] text-[#FFB000]">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {EXPLORE_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex items-center text-[#B9BFE3] transition-all duration-150 hover:translate-x-0.5 hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Official Government Portals */}
          <div>
            <h3 className="font-display text-xs font-extrabold uppercase tracking-[0.14em] text-[#FFB000]">
              Official Portals
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {OFFICIAL_PORTALS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-1 text-[#B9BFE3] transition-colors hover:text-white"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 text-white/45 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#FFB000]"
                      aria-hidden="true"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Trust & Privacy Card */}
          <div className="h-fit rounded-[22px] border border-white/[0.1] bg-gradient-to-br from-[#141738]/90 to-[#0E1026]/90 p-5 shadow-lg">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#10A574]/18 text-[#34D399]">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="text-xs leading-relaxed">
                <p className="font-display text-sm font-bold text-white">
                  Privacy &amp; Verification
                </p>
                <p className="mt-1.5 text-[#A8AED4]">
                  Application drafts and tracking stay locally in your browser
                  and are never sent to external servers. Always verify final
                  eligibility, deadlines, and submissions on official{" "}
                  <code className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-[11px] text-white">
                    .gov.in
                  </code>{" "}
                  portals.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Clean Bottom Bar */}
        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/[0.08] pt-6 text-xs text-[#8D93BA] sm:flex-row sm:items-center">
          <p>
            &copy; {year}{" "}
            <span translate="no" className="notranslate font-semibold text-white">
              JanSetu
            </span>
            . Open source under the MIT License.
          </p>
          <p className="text-[11.5px]">
            Independent citizen-help portal · Not affiliated with any government ministry.
          </p>
        </div>
      </div>
    </footer>
  );
}
