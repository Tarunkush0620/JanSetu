"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  Home,
  IndianRupee,
  Layers,
  Loader2,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Users,
  Volume2,
  X,
} from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { getCategoryAccent, SchemeSeal } from "@/components/SchemeSeal";
import { Tilt3D } from "@/components/Tilt3D";

interface ApiScheme {
  id: string;
  name: string;
  state: string[];
  stateDisplay: string;
  level: "Central" | "State";
  category: string;
  rawCategories: string[];
  ministry: string;
  gender: string;
  caste: string[];
  maxIncome: number | null;
  minAge: number | null;
  maxAge: number | null;
  residence: string;
  benefitShort: string;
  description: string;
  officialUrl: string;
}

interface ApiResponse {
  total: number;
  matched: number;
  page: number;
  pageSize: number;
  totalPages: number;
  topMatches: Array<{ id: string; name: string; stateDisplay: string; benefitShort: string }>;
  schemes: ApiScheme[];
  meta: {
    total: number;
    states: Array<{ name: string; count: number }>;
    categories: Array<{ name: string; count: number }>;
  };
}

const DEFAULT_FILTER_STATE = {
  q: "",
  state: "All",
  category: "All",
  gender: "all",
  caste: "All",
  maxIncome: "any",
  age: "",
  residence: "both",
};

export default function SchemesExplorerPage() {
  const [f, setF] = useState(DEFAULT_FILTER_STATE);
  const [debouncedQ, setDebouncedQ] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(true);

  useEffect(() => {
    // Hydrate initial filters from URL query string (e.g. /schemes?category=Scholarship&age=20)
    if (typeof window !== "undefined") {
      const sp = new URLSearchParams(window.location.search);
      const next: Partial<typeof DEFAULT_FILTER_STATE> = {};
      if (sp.get("category")) next.category = sp.get("category")!;
      if (sp.get("state")) next.state = sp.get("state")!;
      if (sp.get("gender")) next.gender = sp.get("gender")!;
      if (sp.get("caste")) next.caste = sp.get("caste")!;
      if (sp.get("maxIncome")) next.maxIncome = sp.get("maxIncome")!;
      if (sp.get("residence")) next.residence = sp.get("residence")!;
      if (sp.get("age")) next.age = sp.get("age")!;
      if (sp.get("q")) {
        next.q = sp.get("q")!;
        setDebouncedQ(sp.get("q")!);
      }
      if (Object.keys(next).length > 0) {
        setF((prev) => ({ ...prev, ...next }));
      }
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQ(f.q);
      setPage(1);
    }, 220);
    return () => clearTimeout(t);
  }, [f.q]);

  const fetchSchemes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({
        state: f.state,
        category: f.category,
        gender: f.gender,
        caste: f.caste,
        maxIncome: f.maxIncome,
        residence: f.residence,
        q: debouncedQ,
        page: String(page),
        pageSize: "24",
      });
      if (f.age.trim() !== "") qs.set("age", f.age.trim());

      const res = await fetch(`/api/schemes?${qs.toString()}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as ApiResponse;
      setData(json);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load schemes");
    } finally {
      setLoading(false);
    }
  }, [f.state, f.category, f.gender, f.caste, f.maxIncome, f.residence, f.age, debouncedQ, page]);

  useEffect(() => {
    fetchSchemes();
  }, [fetchSchemes]);

  useEffect(() => {
    const onVoiceFilter = (event: Event) => {
      const detail = (event as CustomEvent<Partial<typeof DEFAULT_FILTER_STATE>>).detail;
      if (!detail) return;
      setF((prev) => ({ ...prev, ...detail }));
      if (typeof detail.q === "string") setDebouncedQ(detail.q);
      setPage(1);
    };
    window.addEventListener("jansetu:voice-filter", onVoiceFilter);
    return () => window.removeEventListener("jansetu:voice-filter", onVoiceFilter);
  }, []);

  const resetAll = () => {
    setF(DEFAULT_FILTER_STATE);
    setDebouncedQ("");
    setPage(1);
  };

  const speakCard = (scheme: ApiScheme) => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(
        `${scheme.name}. ${scheme.benefitShort}. For ${scheme.stateDisplay}.`
      );
      u.lang = "en-IN";
      window.speechSynthesis.speak(u);
    }
  };

  const totalCount = data?.meta?.total ?? 4693;
  const activeFilterChips: Array<{ key: string; label: string; clear: () => void }> = [];
  if (f.state !== "All") {
    activeFilterChips.push({
      key: "state",
      label: `State: ${f.state}`,
      clear: () => { setF((prev) => ({ ...prev, state: "All" })); setPage(1); },
    });
  }
  if (f.category !== "All") {
    activeFilterChips.push({
      key: "category",
      label: f.category,
      clear: () => { setF((prev) => ({ ...prev, category: "All" })); setPage(1); },
    });
  }
  if (f.gender !== "all") {
    activeFilterChips.push({
      key: "gender",
      label: `Gender: ${
        f.gender === "transgender"
          ? "Other"
          : f.gender.charAt(0).toUpperCase() + f.gender.slice(1)
      }`,
      clear: () => { setF((prev) => ({ ...prev, gender: "all" })); setPage(1); },
    });
  }
  if (f.caste !== "All") {
    activeFilterChips.push({
      key: "caste",
      label: `Category: ${f.caste}`,
      clear: () => { setF((prev) => ({ ...prev, caste: "All" })); setPage(1); },
    });
  }
  if (f.maxIncome !== "any") {
    const incLabel =
      f.maxIncome === "100000" ? "< ₹1L" :
      f.maxIncome === "200000" ? "< ₹2L" :
      f.maxIncome === "250000" ? "< ₹2.5L" :
      f.maxIncome === "500000" ? "< ₹5L" :
      "< ₹8L";
    activeFilterChips.push({
      key: "maxIncome",
      label: `Income ${incLabel}`,
      clear: () => { setF((prev) => ({ ...prev, maxIncome: "any" })); setPage(1); },
    });
  }
  if (f.age.trim() !== "") {
    activeFilterChips.push({
      key: "age",
      label: `Age: ${f.age.trim()}`,
      clear: () => { setF((prev) => ({ ...prev, age: "" })); setPage(1); },
    });
  }
  if (f.residence !== "both") {
    activeFilterChips.push({
      key: "residence",
      label: f.residence === "rural" ? "Rural Only" : "Urban Only",
      clear: () => { setF((prev) => ({ ...prev, residence: "both" })); setPage(1); },
    });
  }
  if (f.q.trim() !== "") {
    activeFilterChips.push({
      key: "q",
      label: `"${f.q.trim()}"`,
      clear: () => { setF((prev) => ({ ...prev, q: "" })); setDebouncedQ(""); setPage(1); },
    });
  }
  const hasFilters = activeFilterChips.length > 0;

  return (
    <div className="pb-32">
      <PageHero
        eyebrow="All-India Live Database · myScheme.gov.in Dataset"
        title={`Explore ${totalCount.toLocaleString("en-IN")} Schemes`}
        subtitle="Covers all 28 States, 8 Union Territories & Central schemes. Filtered server-side and paginated for blazing speed."
        badge={
          <div
            id="matching-count-badge"
            data-stage-thing="matching-count"
            className="inline-flex items-center gap-2.5 rounded-full bg-[#FFB000] px-6 py-3.5 text-sm font-extrabold text-[#10122B] shadow-xl"
          >
            <Sparkles className="h-4 w-4" />
            <span>
              {loading && !data
                ? "Loading…"
                : `${(data?.matched ?? 0).toLocaleString("en-IN")} of ${totalCount.toLocaleString("en-IN")} Match`}
            </span>
          </div>
        }
      >
        {/* Quick Category Chips right inside the hero (swipeable on mobile) */}
        <div className="flex flex-nowrap gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
          <button
            type="button"
            onClick={() => {
              setF((prev) => ({ ...prev, category: "All" }));
              setPage(1);
            }}
            className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-xs font-bold transition ${
              f.category === "All"
                ? "bg-[#FFB000] text-[#10122B]"
                : "bg-white/15 text-white hover:bg-white/25"
            }`}
          >
            All ({totalCount.toLocaleString("en-IN")})
          </button>
          {(data?.meta?.categories ?? []).slice(0, 8).map((c) => {
            const active = f.category === c.name;
            return (
              <button
                key={c.name}
                type="button"
                onClick={() => {
                  setF((prev) => ({ ...prev, category: c.name }));
                  setPage(1);
                }}
                className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-xs font-bold transition ${
                  active
                    ? "bg-[#FFB000] text-[#10122B]"
                    : "bg-white/15 text-white hover:bg-white/25"
                }`}
              >
                {c.name} ({c.count})
              </button>
            );
          })}
        </div>
      </PageHero>

      <div className="w-full px-6 pt-8 md:px-10 lg:px-14">
        {/* Modern Smooth Filter Studio */}
        <section
          id="scheme-filters-panel"
          data-stage-thing="scheme-filters"
          aria-label="Scheme filter controls"
          className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[var(--card)]/95 p-5 shadow-[0_20px_50px_-28px_rgba(43,43,214,0.45)] backdrop-blur-xl transition-all duration-300 sm:p-7"
        >
          {/* Subtle top ambient accent */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#2B2BD6] via-[#FFB000] to-[#E0346C] opacity-80"
          />

          {/* Top Row: Unified Command Search + Filter Toggle */}
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="group relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-[#8E96FF] transition-colors group-focus-within:text-[#FFB000]" />
              <input
                id="filter-query"
                name="query"
                type="text"
                value={f.q}
                onChange={(e) => setF((prev) => ({ ...prev, q: e.target.value }))}
                placeholder="Search by scheme, ministry, benefit, or state (e.g., B.Tech, Kisan, Solar, UP)…"
                className="w-full rounded-2xl border border-white/10 bg-black/20 py-3.5 pl-12 pr-20 text-sm font-medium text-[var(--ink)] placeholder:text-[var(--mut)] transition-all duration-200 hover:border-white/20 focus:border-[#FFB000]/70 focus:bg-black/30 focus:outline-none focus:ring-4 focus:ring-[#FFB000]/15"
              />
              <div className="absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-1.5">
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin text-[#FFB000]" />
                ) : null}
                {f.q ? (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => {
                      setF((prev) => ({ ...prev, q: "" }));
                      setDebouncedQ("");
                      setPage(1);
                    }}
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-[var(--mut)] transition hover:bg-white/20 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 lg:shrink-0">
              <button
                type="button"
                onClick={() => setShowFilters((v) => !v)}
                className={`inline-flex items-center gap-2 rounded-2xl border px-4 py-3.5 text-xs font-bold transition-all duration-200 ${
                  showFilters
                    ? "border-[#5963FF]/60 bg-[#2B2BD6]/25 text-white shadow-inner"
                    : "border-white/10 bg-white/[0.04] text-[var(--ink)] hover:border-white/25 hover:bg-white/[0.08]"
                }`}
              >
                <SlidersHorizontal className="h-4 w-4 text-[#FFB000]" />
                <span>Filters</span>
                {activeFilterChips.length > 0 ? (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FFB000] px-1.5 text-[10px] font-extrabold text-[#10122B]">
                    {activeFilterChips.length}
                  </span>
                ) : null}
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-300 ${
                    showFilters ? "rotate-180" : ""
                  }`}
                />
              </button>

              {hasFilters ? (
                <button
                  id="btn-reset-filters"
                  type="button"
                  onClick={resetAll}
                  className="inline-flex items-center gap-1.5 rounded-2xl border border-[#E0346C]/40 bg-[#E0346C]/15 px-4 py-3.5 text-xs font-bold text-[#FFA8C5] transition-all duration-200 hover:bg-[#E0346C]/25 hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Clear All
                </button>
              ) : null}
            </div>
          </div>

          {/* Smooth Collapsible Filter Body */}
          <div
            className={`grid transition-[grid-template-rows,opacity,margin] duration-300 ease-out ${
              showFilters
                ? "mt-5 grid-rows-[1fr] opacity-100"
                : "mt-0 grid-rows-[0fr] opacity-0 pointer-events-none"
            }`}
          >
            <div className="overflow-hidden">
              {/* Row 1: Balanced 4 Dropdowns with embedded icons */}
              <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                {/* State */}
                <div className="group">
                  <label
                    htmlFor="filter-state"
                    className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--mut)]"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#FFB000]" />
                    State / UT (36)
                  </label>
                  <div className="relative">
                    <select
                      id="filter-state"
                      value={f.state}
                      onChange={(e) => {
                        setF((prev) => ({ ...prev, state: e.target.value }));
                        setPage(1);
                      }}
                      className="w-full cursor-pointer appearance-none rounded-xl border border-white/10 bg-[#0F1126] py-2.5 pl-3.5 pr-9 text-sm font-semibold text-white transition-all duration-200 hover:border-[#5963FF]/50 focus:border-[#FFB000]/70 focus:outline-none focus:ring-2 focus:ring-[#FFB000]/20"
                    >
                      <option value="All">All States &amp; Central ({totalCount})</option>
                      {(data?.meta?.states ?? []).map((st) => (
                        <option key={st.name} value={st.name}>
                          {st.name} ({st.count})
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--mut)]" />
                  </div>
                </div>

                {/* Category */}
                <div className="group">
                  <label
                    htmlFor="filter-category"
                    className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--mut)]"
                  >
                    <Layers className="h-3.5 w-3.5 text-[#8E96FF]" />
                    Category
                  </label>
                  <div className="relative">
                    <select
                      id="filter-category"
                      value={f.category}
                      onChange={(e) => {
                        setF((prev) => ({ ...prev, category: e.target.value }));
                        setPage(1);
                      }}
                      className="w-full cursor-pointer appearance-none rounded-xl border border-white/10 bg-[#0F1126] py-2.5 pl-3.5 pr-9 text-sm font-semibold text-white transition-all duration-200 hover:border-[#5963FF]/50 focus:border-[#FFB000]/70 focus:outline-none focus:ring-2 focus:ring-[#FFB000]/20"
                    >
                      <option value="All">All Categories</option>
                      {(data?.meta?.categories ?? []).map((c) => (
                        <option key={c.name} value={c.name}>
                          {c.name} ({c.count})
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--mut)]" />
                  </div>
                </div>

                {/* Social Category */}
                <div className="group">
                  <label
                    htmlFor="filter-social-category"
                    className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--mut)]"
                  >
                    <Users className="h-3.5 w-3.5 text-[#7CE5BE]" />
                    Social Category
                  </label>
                  <div className="relative">
                    <select
                      id="filter-social-category"
                      value={f.caste}
                      onChange={(e) => {
                        setF((prev) => ({ ...prev, caste: e.target.value }));
                        setPage(1);
                      }}
                      className="w-full cursor-pointer appearance-none rounded-xl border border-white/10 bg-[#0F1126] py-2.5 pl-3.5 pr-9 text-sm font-semibold text-white transition-all duration-200 hover:border-[#5963FF]/50 focus:border-[#FFB000]/70 focus:outline-none focus:ring-2 focus:ring-[#FFB000]/20"
                    >
                      <option value="All">All Categories</option>
                      <option value="General">General</option>
                      <option value="OBC">OBC</option>
                      <option value="SC">SC</option>
                      <option value="ST">ST</option>
                      <option value="EWS">EWS</option>
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--mut)]" />
                  </div>
                </div>

                {/* Max Income */}
                <div className="group">
                  <label
                    htmlFor="filter-max-income"
                    className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--mut)]"
                  >
                    <IndianRupee className="h-3.5 w-3.5 text-[#FF9DBB]" />
                    Max Annual Income
                  </label>
                  <div className="relative">
                    <select
                      id="filter-max-income"
                      value={f.maxIncome}
                      onChange={(e) => {
                        setF((prev) => ({ ...prev, maxIncome: e.target.value }));
                        setPage(1);
                      }}
                      className="w-full cursor-pointer appearance-none rounded-xl border border-white/10 bg-[#0F1126] py-2.5 pl-3.5 pr-9 text-sm font-semibold text-white transition-all duration-200 hover:border-[#5963FF]/50 focus:border-[#FFB000]/70 focus:outline-none focus:ring-2 focus:ring-[#FFB000]/20"
                    >
                      <option value="any">Any Income</option>
                      <option value="100000">Under ₹1 Lakh</option>
                      <option value="200000">Under ₹2 Lakh</option>
                      <option value="250000">Under ₹2.5 Lakh</option>
                      <option value="500000">Under ₹5 Lakh</option>
                      <option value="800000">Under ₹8 Lakh</option>
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--mut)]" />
                  </div>
                </div>
              </div>

              {/* Row 2: Tactile Segmented Pills (Gender + Residence + Quick Age) */}
              <div className="mt-4 grid gap-4 border-t border-dashed border-white/10 pt-4 lg:grid-cols-[1.2fr_1fr_0.9fr]">
                {/* Gender Pills */}
                <div>
                  <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--mut)]">
                    Gender
                  </span>
                  <div className="flex flex-wrap gap-1.5 rounded-2xl border border-white/10 bg-[#0F1126] p-1">
                    {[
                      { v: "all", label: "All" },
                      { v: "female", label: "Female" },
                      { v: "male", label: "Male" },
                      { v: "transgender", label: "Other" },
                    ].map((opt) => {
                      const active = f.gender === opt.v;
                      return (
                        <button
                          key={opt.v}
                          type="button"
                          onClick={() => {
                            setF((prev) => ({ ...prev, gender: opt.v }));
                            setPage(1);
                          }}
                          className={`flex-1 rounded-xl px-3 py-2 text-xs font-bold transition-all duration-200 ${
                            active
                              ? "bg-[#2B2BD6] text-white shadow-md"
                              : "text-[var(--mut)] hover:bg-white/[0.06] hover:text-white"
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Residence Pills */}
                <div>
                  <span className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--mut)]">
                    <Home className="h-3.5 w-3.5 text-[#FFB000]" />
                    Residence
                  </span>
                  <div className="flex gap-1.5 rounded-2xl border border-white/10 bg-[#0F1126] p-1">
                    {[
                      { v: "both", label: "Both" },
                      { v: "rural", label: "Rural" },
                      { v: "urban", label: "Urban" },
                    ].map((opt) => {
                      const active = f.residence === opt.v;
                      return (
                        <button
                          key={opt.v}
                          type="button"
                          onClick={() => {
                            setF((prev) => ({ ...prev, residence: opt.v }));
                            setPage(1);
                          }}
                          className={`flex-1 rounded-xl px-3 py-2 text-xs font-bold transition-all duration-200 ${
                            active
                              ? "bg-[#FFB000] text-[#10122B] shadow-md"
                              : "text-[var(--mut)] hover:bg-white/[0.06] hover:text-white"
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Age Manual Input */}
                <div>
                  <label
                    htmlFor="filter-education"
                    className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--mut)]"
                  >
                    Your Age
                  </label>
                  <div className="relative">
                    <input
                      id="filter-education"
                      type="number"
                      min={0}
                      max={120}
                      value={f.age}
                      onChange={(e) => {
                        setF((prev) => ({ ...prev, age: e.target.value }));
                        setPage(1);
                      }}
                      placeholder="Enter age (e.g., 20)"
                      className="w-full rounded-2xl border border-white/10 bg-[#0F1126] py-2.5 pl-4 pr-10 text-sm font-semibold text-white placeholder:text-[var(--mut)] transition-all duration-200 hover:border-[#5963FF]/50 focus:border-[#FFB000]/70 focus:outline-none focus:ring-2 focus:ring-[#FFB000]/20"
                    />
                    {f.age ? (
                      <button
                        type="button"
                        aria-label="Clear age"
                        onClick={() => {
                          setF((prev) => ({ ...prev, age: "" }));
                          setPage(1);
                        }}
                        className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-[var(--mut)] transition hover:bg-white/20 hover:text-white"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Active Applied Chips Strip */}
          {hasFilters ? (
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--mut)]">
                Active:
              </span>
              {activeFilterChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={chip.clear}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#5963FF]/45 bg-[#2B2BD6]/25 px-3 py-1 text-xs font-bold text-[#DCE0FF] transition-all duration-150 hover:border-[#E0346C]/60 hover:bg-[#E0346C]/20 hover:text-white"
                >
                  <span>{chip.label}</span>
                  <X className="h-3 w-3 opacity-80" />
                </button>
              ))}
            </div>
          ) : null}
        </section>

        {/* Results Grid */}
        <section
          id="schemes-results-grid"
          data-stage-thing="schemes-results"
          className="mt-8"
        >
          {error ? (
            <div className="js-panel border-red-400/40 p-10 text-center">
              <p className="font-bold text-red-400">Could not load schemes: {error}</p>
              <button
                type="button"
                onClick={fetchSchemes}
                className="mt-4 rounded-full bg-[#2B2BD6] px-6 py-2.5 text-sm font-bold text-white"
              >
                Retry
              </button>
            </div>
          ) : loading ? (
            <div className="js-panel flex flex-col items-center justify-center py-24">
              <Loader2 className="h-9 w-9 animate-spin text-[#FFB000]" />
              <p className="js-muted mt-3 text-sm font-semibold">
                Filtering {totalCount.toLocaleString("en-IN")} Indian government schemes…
              </p>
            </div>
          ) : !data || data.schemes.length === 0 ? (
            <div className="js-panel border-dashed p-14 text-center">
              <h2 className="font-display text-2xl font-bold">
                No schemes matched those exact filters
              </h2>
              <p className="js-muted mt-2 text-sm">
                Try widening your income, age, or clearing one of the filters.
              </p>
              <button
                type="button"
                onClick={resetAll}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#FFB000] px-6 py-3 text-sm font-bold text-[#10122B]"
              >
                <RotateCcw className="h-4 w-4" />
                Show All {totalCount.toLocaleString("en-IN")} Schemes
              </button>
            </div>
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {data.schemes.map((scheme, idx) => {
                  const accent = getCategoryAccent(scheme.category);
                  return (
                    <Tilt3D
                      as="article"
                      key={scheme.id}
                      maxTilt={6}
                      scale={1.018}
                      style={{
                        animationDelay: `${Math.min(idx * 35, 350)}ms`,
                      }}
                      className="card-enter-3d group relative flex h-full flex-col justify-between overflow-hidden rounded-[26px] border border-[var(--line)] bg-[var(--card)] hover:border-[#FFB000]/65 hover:shadow-[0_26px_54px_-18px_rgba(0,0,0,0.68)]"
                    >
                      {/* Top Category Accent Strip */}
                      <div
                        className="relative z-10 h-1.5 w-full opacity-90 transition-opacity group-hover:opacity-100"
                        style={{ backgroundColor: accent }}
                      />

                      <div className="relative z-10 flex flex-1 flex-col p-5">
                        {/* Header: Official Logo Seal + State Badge */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="depth-pop">
                            <SchemeSeal
                              name={scheme.name}
                              ministry={scheme.ministry}
                              stateDisplay={scheme.stateDisplay}
                              level={scheme.level}
                              category={scheme.category}
                            />
                          </div>

                          <div className="flex flex-col items-end gap-1.5">
                            <span
                              className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                                scheme.level === "Central"
                                  ? "js-badge-central"
                                  : "js-badge-state"
                              }`}
                            >
                              {scheme.stateDisplay}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#10A574]">
                              <CheckCircle2 className="h-3 w-3" />
                              myScheme
                            </span>
                          </div>
                        </div>

                        {/* Title & Ministry */}
                        <h3 className="mt-4 line-clamp-2 font-display text-[1.18rem] font-extrabold leading-snug tracking-tight">
                          {scheme.name}
                        </h3>
                        <p className="js-muted mt-1 line-clamp-1 text-xs font-medium">
                          {scheme.ministry}
                        </p>

                        {/* Benefit Callout Box */}
                        <div
                          className="mt-3.5 rounded-2xl border border-white/[0.08] bg-white/[0.04] px-3.5 py-2.5"
                          style={{ borderLeftWidth: "3px", borderLeftColor: accent }}
                        >
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#FFB000]">
                            Key Benefit
                          </p>
                          <p className="mt-0.5 line-clamp-2 text-[13px] font-semibold leading-snug text-[var(--ink)]">
                            {scheme.benefitShort}
                          </p>
                        </div>

                        {/* Tags */}
                        <div className="mt-3.5 flex flex-wrap gap-1.5 text-[11px]">
                          <span className="js-chip px-2.5 py-0.5 font-semibold">
                            {scheme.category}
                          </span>
                          {scheme.gender !== "all" ? (
                            <span className="rounded-full bg-[#E0346C]/20 px-2.5 py-0.5 font-semibold text-[#FF8FB1] capitalize">
                              {scheme.gender}
                            </span>
                          ) : null}
                          {scheme.minAge !== null || scheme.maxAge !== null ? (
                            <span className="rounded-full bg-[#10A574]/20 px-2.5 py-0.5 font-semibold text-[#5EEAD4]">
                              Age {scheme.minAge ?? 0}–{scheme.maxAge ?? "Any"}
                            </span>
                          ) : null}
                        </div>

                        {/* Spacer to push footer flush to bottom */}
                        <div className="flex-1" />

                        {/* Action Footer */}
                        <div className="mt-4 flex items-center justify-between gap-2 border-t border-dashed js-divider pt-3.5">
                          <button
                            type="button"
                            onClick={() => speakCard(scheme)}
                            className="inline-flex items-center gap-1.5 text-xs font-bold transition hover:text-[#FFB000]"
                          >
                            <Volume2 className="h-4 w-4 text-[#E0346C]" />
                            Listen
                          </button>

                          <div className="flex items-center gap-2">
                            <Link
                              href={`/schemes/${scheme.id}`}
                              className="inline-flex items-center gap-1 rounded-full bg-[#2B2BD6] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#FFB000] hover:text-[#10122B]"
                            >
                              Guide
                              <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                            <Link
                              href={`/apply/${scheme.id}`}
                              className="js-chip inline-flex items-center px-3.5 py-2 text-xs font-bold"
                            >
                              Apply
                            </Link>
                          </div>
                        </div>
                      </div>
                    </Tilt3D>
                  );
                })}
              </div>

              {/* Pagination Bar */}
              <div className="js-panel mt-9 flex flex-wrap items-center justify-between gap-4 px-6 py-4">
                <p className="js-muted text-sm">
                  Page <strong className="text-[var(--ink)]">{data.page}</strong> of{" "}
                  <strong className="text-[var(--ink)]">{data.totalPages}</strong> · Showing{" "}
                  <strong className="text-[var(--ink)]">{data.schemes.length}</strong> of{" "}
                  <strong className="text-[var(--ink)]">
                    {data.matched.toLocaleString("en-IN")}
                  </strong>{" "}
                  matches
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={data.page <= 1}
                    onClick={() => {
                      setPage((p) => Math.max(1, p - 1));
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="js-chip inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold disabled:opacity-40"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Prev
                  </button>
                  <button
                    type="button"
                    disabled={data.page >= data.totalPages}
                    onClick={() => {
                      setPage((p) => Math.min(data.totalPages, p + 1));
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#2B2BD6] px-5 py-2 text-sm font-bold text-white hover:bg-[#3B3BE6] disabled:opacity-40"
                  >
                    Next
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </>
          )}
        </section>

        {/* Marigold Official Attribution Banner matching Home closing CTA */}
        <section className="mt-12 rounded-[36px] bg-[#FFB000] px-8 py-12 text-[#10122B] shadow-xl">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#10122B]/70">
                Dataset Source · Official Government Portal
              </p>
              <h2 className="mt-1 font-display text-3xl font-extrabold leading-tight">
                Aapka haq, aapki bhasha.
              </h2>
              <p className="mt-2 max-w-2xl text-sm font-medium text-[#10122B]/85">
                All {totalCount.toLocaleString("en-IN")} schemes are indexed from{" "}
                <strong>myScheme.gov.in</strong> via Hugging Face. Always verify final deadlines on the official portal.
              </p>
            </div>
            <a
              href="https://www.myscheme.gov.in/search"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#10122B] px-7 py-4 text-sm font-bold text-white transition hover:scale-[1.02]"
            >
              Open myScheme.gov.in
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
