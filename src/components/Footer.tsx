import React from "react";
import Link from "next/link";
import { AudioWaveform, ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t js-divider bg-[#08091A] text-[#DCE0FF]">
      <div className="civic-accent-bar h-1 w-full" aria-hidden="true" />
      <div className="mx-auto w-full max-w-none px-6 pb-24 pt-10 md:px-10 md:pb-10 lg:px-14">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2 font-display text-xl font-extrabold text-white">
              <AudioWaveform className="h-5 w-5 text-[#FFB000]" />
              <span>JanSetu · जनसेतु</span>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-[#AAAED4]">
              Aapka haq, aapki bhasha. Voice-first Indian Government Scheme &amp;
              Scholarship Navigator built for the Voqalize &ldquo;Developers
              Assemble&rdquo; hackathon.
            </p>
          </div>
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#FFB000]">
              Explore
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/" className="hover:text-white hover:underline">
                  Portal Home
                </Link>
              </li>
              <li>
                <Link
                  href="/schemes"
                  className="hover:text-white hover:underline"
                >
                  All 4,693 Central &amp; State Schemes
                </Link>
              </li>
              <li>
                <Link
                  href="/voice"
                  className="hover:text-white hover:underline"
                >
                  Voice Brain (Live Control Room)
                </Link>
              </li>
              <li>
                <Link
                  href="/schemes/up-post-matric-scholarship"
                  className="hover:text-white hover:underline"
                >
                  UP Post-Matric Scholarship Guide
                </Link>
              </li>
              <li>
                <Link
                  href="/status"
                  className="hover:text-white hover:underline"
                >
                  Application Status Tracker
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <div className="flex items-start gap-2.5 rounded-2xl border border-white/10 bg-white/5 p-4">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#10A574]" />
              <div className="text-xs leading-relaxed text-[#DCE0FF]">
                <p className="font-semibold text-white">
                  Sample Data &amp; Safety Notice
                </p>
                <p className="mt-1 text-[#AAAED4]">
                  Applications submitted in this prototype are saved in your
                  browser{" "}
                  <code className="rounded bg-white/10 px-1 py-0.5 text-white">
                    localStorage
                  </code>
                  . Always verify final eligibility on official{" "}
                  <code className="rounded bg-white/10 px-1 py-0.5 text-white">
                    .gov.in
                  </code>{" "}
                  portals.
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-8 border-t border-white/10 pt-5 text-center text-xs text-[#AAAED4]">
          Built with Next.js, TypeScript, Tailwind CSS &amp; Voqalize Voice AI
          · Hindi, Hinglish, English &amp; 60+ languages
        </div>
      </div>
    </footer>
  );
}
