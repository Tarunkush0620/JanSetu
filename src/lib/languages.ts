export interface AppLanguage {
  code: string;
  name: string;
  native: string;
  glyph: string;
  rtl?: boolean;
  aliases?: string[];
}

export const APP_LANGUAGES: AppLanguage[] = [
  { code: "en", name: "English", native: "English", glyph: "Aa", aliases: ["english", "angrezi", "inglish"] },
  { code: "hi", name: "Hindi", native: "हिन्दी", glyph: "अ", aliases: ["hindi", "hinglish", "हिन्दी", "हिंदी"] },
  { code: "bn", name: "Bengali", native: "বাংলা", glyph: "অ", aliases: ["bengali", "bangla", "বাংলা"] },
  { code: "te", name: "Telugu", native: "తెలుగు", glyph: "అ", aliases: ["telugu", "తెలుగు"] },
  { code: "mr", name: "Marathi", native: "मराठी", glyph: "म", aliases: ["marathi", "मराठी"] },
  { code: "ta", name: "Tamil", native: "தமிழ்", glyph: "அ", aliases: ["tamil", "தமிழ்"] },
  { code: "ur", name: "Urdu", native: "اردو", glyph: "ا", rtl: true, aliases: ["urdu", "اردو"] },
  { code: "gu", name: "Gujarati", native: "ગુજરાતી", glyph: "અ", aliases: ["gujarati", "ગુજરાતી"] },
  { code: "kn", name: "Kannada", native: "ಕನ್ನಡ", glyph: "ಅ", aliases: ["kannada", "ಕನ್ನಡ"] },
  { code: "ml", name: "Malayalam", native: "മലയാളം", glyph: "അ", aliases: ["malayalam", "മലയാളം"] },
  { code: "or", name: "Odia", native: "ଓଡ଼ିଆ", glyph: "ଅ", aliases: ["odia", "oriya", "ଓଡ଼ିଆ"] },
  { code: "pa", name: "Punjabi", native: "ਪੰਜਾਬੀ", glyph: "ਅ", aliases: ["punjabi", "panjabi", "ਪੰਜਾਬੀ"] },
  { code: "as", name: "Assamese", native: "অসমীয়া", glyph: "অ", aliases: ["assamese", "asamiya", "অসমীয়া"] },
  { code: "mai", name: "Maithili", native: "मैथिली", glyph: "मै", aliases: ["maithili", "मैथिली"] },
  { code: "sa", name: "Sanskrit", native: "संस्कृतम्", glyph: "ॐ", aliases: ["sanskrit", "संस्कृतम्", "संस्कृत"] },
  { code: "ne", name: "Nepali", native: "नेपाली", glyph: "ने", aliases: ["nepali", "नेपाली"] },
  { code: "sd", name: "Sindhi", native: "سنڌي", glyph: "س", rtl: true, aliases: ["sindhi", "سنڌي"] },
  { code: "gom", name: "Konkani", native: "कोंकणी", glyph: "कों", aliases: ["konkani", "कोंकणी"] },
  { code: "doi", name: "Dogri", native: "डोगरी", glyph: "डो", aliases: ["dogri", "डोगरी"] },
  { code: "mni-Mtei", name: "Manipuri", native: "ꯃꯩꯇꯩꯂꯣꯟ", glyph: "ꯃ", aliases: ["manipuri", "meitei", "meiteilon"] },
  { code: "brx", name: "Bodo", native: "बर'", glyph: "ब", aliases: ["bodo", "बर"] },
  { code: "sat", name: "Santali", native: "ᱥᱟᱱᱛᱟᱲᱤ", glyph: "ᱥ", aliases: ["santali", "santhali"] },
  { code: "ks", name: "Kashmiri", native: "कॉशुर", glyph: "कॉ", rtl: true, aliases: ["kashmiri", "कॉशुर"] },
];

export const RTL_LANG_CODES = new Set<string>(
  APP_LANGUAGES.filter((l) => l.rtl).map((l) => l.code)
);

export function getLanguageByCode(code?: string | null): AppLanguage {
  if (!code) return APP_LANGUAGES[0];
  const exact = APP_LANGUAGES.find(
    (l) => l.code.toLowerCase() === code.trim().toLowerCase()
  );
  if (exact) return exact;
  const q = code.trim().toLowerCase();
  const byAlias = APP_LANGUAGES.find(
    (l) =>
      l.name.toLowerCase() === q ||
      l.native.toLowerCase() === q ||
      l.aliases?.some((a) => a.toLowerCase() === q || q.includes(a.toLowerCase()))
  );
  return byAlias ?? APP_LANGUAGES[0];
}

export function isSupportedLanguage(code: string): boolean {
  const q = code.trim().toLowerCase();
  return APP_LANGUAGES.some(
    (l) =>
      l.code.toLowerCase() === q ||
      l.name.toLowerCase() === q ||
      l.aliases?.some((a) => a.toLowerCase() === q)
  );
}
