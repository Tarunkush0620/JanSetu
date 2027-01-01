import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { JanSetuProvider } from "@/components/JanSetuProvider";
import { VoiceSessionProvider } from "@/components/VoiceSessionContext";
import { LanguageProvider } from "@/context/LanguageContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ScrollProgressBar } from "@/components/ScrollProgressBar";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-bricolage",
  display: "swap",
});

const figtree = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-figtree",
  display: "swap",
});

export const metadata: Metadata = {
  title: "JanSetu — Bolo. Scheme mil jayegi.",
  description:
    "Voice-first Indian Government Scheme & Scholarship Navigator powered by Voqalize. Explore 4,693+ Central & State schemes across all 28 States & 8 UTs.",
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    shortcut: "/favicon.svg",
    apple: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const voqalizeKey = process.env.NEXT_PUBLIC_VOQALIZE_KEY;

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${bricolage.variable} ${figtree.variable}`}
    >
      <body className="flex min-h-screen flex-col font-sans bg-[var(--bg)] text-[var(--ink)]">
        <ScrollProgressBar />
        <LanguageProvider>
          <JanSetuProvider>
            <VoiceSessionProvider>
              <Navbar />
              <main className="flex-1">{children}</main>
              <Footer />
            </VoiceSessionProvider>
          </JanSetuProvider>
        </LanguageProvider>

        {voqalizeKey ? (
          <Script
            src="https://cdn.voqalize.com/sites/site.js"
            data-key={voqalizeKey}
            strategy="afterInteractive"
          />
        ) : null}
      </body>
    </html>
  );
}
