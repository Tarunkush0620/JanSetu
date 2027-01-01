"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  APP_LANGUAGES,
  getLanguageByCode,
  RTL_LANG_CODES,
  type AppLanguage,
} from "@/lib/languages";

const STORAGE_KEY = "jansetu_app_lang";
const INCLUDED_LANGUAGES = APP_LANGUAGES.map((l) => l.code).join(",");

declare global {
  interface Window {
    google?: {
      translate?: {
        TranslateElement: new (
          options: {
            pageLanguage: string;
            includedLanguages: string;
            autoDisplay: boolean;
          },
          elementId: string
        ) => unknown;
      };
    };
    googleTranslateElementInit?: () => void;
  }
}

export interface LanguageContextValue {
  currentLang: string;
  currentLanguage: AppLanguage;
  isRtl: boolean;
  setLanguage: (langCode: string) => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function setGoogTransCookie(langCode: string) {
  if (typeof document === "undefined") return;
  const host = window.location.hostname;
  const expire = "Thu, 01 Jan 1970 00:00:00 GMT";
  if (langCode === "en") {
    document.cookie = `googtrans=; path=/; expires=${expire}`;
    if (host && host !== "localhost") {
      document.cookie = `googtrans=; path=/; domain=${host}; expires=${expire}`;
      const parts = host.split(".");
      if (parts.length >= 2) {
        document.cookie = `googtrans=; path=/; domain=.${parts.slice(-2).join(".")}; expires=${expire}`;
      }
    }
    return;
  }
  const value = `/en/${langCode}`;
  document.cookie = `googtrans=${value}; path=/`;
  if (host && host !== "localhost") {
    document.cookie = `googtrans=${value}; path=/; domain=.${host.split(".").slice(-2).join(".")}`;
  }
}

function readCookieLang(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/(?:^|;\s*)googtrans=\/[^/]+\/([^;]+)/);
  if (!match?.[1]) return null;
  return decodeURIComponent(match[1]);
}

function applyHtmlDirAndLang(langCode: string) {
  if (typeof document === "undefined") return;
  const html = document.documentElement;
  html.setAttribute("dir", RTL_LANG_CODES.has(langCode) ? "rtl" : "ltr");
  html.setAttribute("lang", langCode);
}

function triggerGoogleCombo(langCode: string): boolean {
  if (typeof document === "undefined") return false;
  const combo = document.querySelector<HTMLSelectElement>(".goog-te-combo");
  if (!combo) return false;
  const target = langCode === "en" ? "" : langCode;
  if (combo.value === target && target !== "") {
    combo.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }
  // Verify option exists in Google Translate dropdown
  const hasOption = Array.from(combo.options).some(
    (opt) => opt.value === langCode || (langCode === "en" && opt.value === "")
  );
  if (langCode !== "en" && !hasOption) {
    return false;
  }
  combo.value = target;
  combo.dispatchEvent(new Event("change", { bubbles: true }));
  // Trigger a second gentle pass if Google ignores the first on rapid switch
  if (langCode !== "en") {
    window.setTimeout(() => {
      const c = document.querySelector<HTMLSelectElement>(".goog-te-combo");
      if (c && c.value !== langCode) {
        c.value = langCode;
        c.dispatchEvent(new Event("change", { bubbles: true }));
      }
    }, 180);
  }
  return true;
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [currentLang, setCurrentLang] = useState<string>("en");
  const retryTimerRef = useRef<number | null>(null);
  const loadedRef = useRef(false);

  const ensureScriptLoaded = useCallback(() => {
    if (typeof window === "undefined" || loadedRef.current) return;
    loadedRef.current = true;

    window.googleTranslateElementInit = () => {
      const container = document.getElementById("google_translate_element");
      if (!container || !window.google?.translate?.TranslateElement) return;
      if (container.childElementCount > 0) return;
      new window.google.translate.TranslateElement(
        {
          pageLanguage: "en",
          includedLanguages: INCLUDED_LANGUAGES,
          autoDisplay: false,
        },
        "google_translate_element"
      );
    };

    if (
      document.querySelector(
        'script[src*="translate.google.com/translate_a/element.js"]'
      )
    ) {
      window.googleTranslateElementInit();
      return;
    }

    const script = document.createElement("script");
    script.src =
      "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
    script.async = true;
    script.defer = true;
    document.body.appendChild(script);
  }, []);

  const applyLanguageWithRetry = useCallback(
    (langCode: string) => {
      if (retryTimerRef.current) {
        window.clearInterval(retryTimerRef.current);
        retryTimerRef.current = null;
      }
      if (triggerGoogleCombo(langCode)) return;
      ensureScriptLoaded();
      let tries = 0;
      retryTimerRef.current = window.setInterval(() => {
        tries += 1;
        if (triggerGoogleCombo(langCode) || tries >= 24) {
          if (retryTimerRef.current) {
            window.clearInterval(retryTimerRef.current);
            retryTimerRef.current = null;
          }
        }
      }, 250);
    },
    [ensureScriptLoaded]
  );

  // Hydrate saved language on mount without breaking React SSR hydration
  useEffect(() => {
    const saved =
      (() => {
        try {
          return window.localStorage.getItem(STORAGE_KEY);
        } catch {
          return null;
        }
      })() || readCookieLang();
    const initial = saved ? getLanguageByCode(saved).code : "en";
    setCurrentLang(initial);
    applyHtmlDirAndLang(initial);
    ensureScriptLoaded();
    if (initial !== "en") {
      setGoogTransCookie(initial);
      applyLanguageWithRetry(initial);
    }

    const onExternalLang = (e: Event) => {
      const code = (e as CustomEvent<{ languageCode?: string }>).detail
        ?.languageCode;
      if (typeof code === "string" && code.trim()) {
        const resolved = getLanguageByCode(code).code;
        setCurrentLang(resolved);
        try {
          window.localStorage.setItem(STORAGE_KEY, resolved);
        } catch {
          // ignore
        }
        setGoogTransCookie(resolved);
        applyHtmlDirAndLang(resolved);
        if (resolved === "en") {
          const resetOk = triggerGoogleCombo("en");
          if (!resetOk) window.location.reload();
        } else {
          applyLanguageWithRetry(resolved);
        }
      }
    };

    window.addEventListener("jansetu:set-language", onExternalLang);
    return () => {
      window.removeEventListener("jansetu:set-language", onExternalLang);
      if (retryTimerRef.current) {
        window.clearInterval(retryTimerRef.current);
        retryTimerRef.current = null;
      }
    };
  }, [applyLanguageWithRetry, ensureScriptLoaded]);

  const setLanguage = useCallback(
    (langCode: string) => {
      const resolved = getLanguageByCode(langCode).code;
      const wasTranslated = currentLang !== "en";
      setCurrentLang(resolved);
      try {
        window.localStorage.setItem(STORAGE_KEY, resolved);
      } catch {
        // ignore storage restrictions
      }
      setGoogTransCookie(resolved);
      applyHtmlDirAndLang(resolved);

      if (resolved === "en") {
        // Google Translate restores original DOM cleanly on reload if combo reset isn't instant
        const restored = triggerGoogleCombo("en");
        if (!restored && wasTranslated) {
          window.location.reload();
        } else if (wasTranslated) {
          // Give combo a beat; if still marked translated, reload once for pristine English
          window.setTimeout(() => {
            if (document.documentElement.classList.contains("translated-ltr") ||
                document.documentElement.classList.contains("translated-rtl")) {
              window.location.reload();
            }
          }, 350);
        }
        return;
      }

      applyLanguageWithRetry(resolved);
    },
    [applyLanguageWithRetry, currentLang]
  );

  const value = useMemo<LanguageContextValue>(() => {
    const info = getLanguageByCode(currentLang);
    return {
      currentLang: info.code,
      currentLanguage: info,
      isRtl: RTL_LANG_CODES.has(info.code),
      setLanguage,
    };
  }, [currentLang, setLanguage]);

  return (
    <LanguageContext.Provider value={value}>
      {/* Hidden headless Google Translate mount container */}
      <div
        id="google_translate_element"
        className="notranslate hidden"
        translate="no"
        aria-hidden="true"
      />
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used inside LanguageProvider");
  }
  return ctx;
}
