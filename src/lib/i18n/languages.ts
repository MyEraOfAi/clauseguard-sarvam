export type LocaleCode =
  | "en"
  | "te"
  | "hi"
  | "mr"
  | "ta"
  | "kn"
  | "ml"
  | "bn"
  | "gu"
  | "pa"
  | "or"
  | "ur";

export interface LanguageConfig {
  code: LocaleCode;
  bcp47: "te-IN" | "en-IN";
  nativeName: string;
  englishName: string;
  dir: "ltr" | "rtl";
  isIndic: boolean;
  fontClass: string;
}

export const SUPPORTED_LANGUAGES: LanguageConfig[] = [
  {
    code: "en",
    bcp47: "en-IN",
    nativeName: "English",
    englishName: "English",
    dir: "ltr",
    isIndic: false,
    fontClass: "font-sans",
  },
  {
    code: "te",
    bcp47: "te-IN",
    nativeName: "తెలుగు",
    englishName: "Telugu",
    dir: "ltr",
    isIndic: true,
    fontClass: "font-telugu",
  },
  {
    code: "hi",
    bcp47: "en-IN",
    nativeName: "हिन्दी",
    englishName: "Hindi",
    dir: "ltr",
    isIndic: true,
    fontClass: "font-devanagari",
  },
  {
    code: "mr",
    bcp47: "en-IN",
    nativeName: "मराठी",
    englishName: "Marathi",
    dir: "ltr",
    isIndic: true,
    fontClass: "font-devanagari",
  },
  {
    code: "ta",
    bcp47: "en-IN",
    nativeName: "தமிழ்",
    englishName: "Tamil",
    dir: "ltr",
    isIndic: true,
    fontClass: "font-tamil",
  },
  {
    code: "kn",
    bcp47: "en-IN",
    nativeName: "ಕನ್ನಡ",
    englishName: "Kannada",
    dir: "ltr",
    isIndic: true,
    fontClass: "font-kannada",
  },
  {
    code: "ml",
    bcp47: "en-IN",
    nativeName: "മലയാളം",
    englishName: "Malayalam",
    dir: "ltr",
    isIndic: true,
    fontClass: "font-malayalam",
  },
  {
    code: "bn",
    bcp47: "en-IN",
    nativeName: "বাংলা",
    englishName: "Bengali",
    dir: "ltr",
    isIndic: true,
    fontClass: "font-bengali",
  },
  {
    code: "gu",
    bcp47: "en-IN",
    nativeName: "ગુજરાતી",
    englishName: "Gujarati",
    dir: "ltr",
    isIndic: true,
    fontClass: "font-gujarati",
  },
  {
    code: "pa",
    bcp47: "en-IN",
    nativeName: "ਪੰਜਾਬੀ",
    englishName: "Punjabi",
    dir: "ltr",
    isIndic: true,
    fontClass: "font-gurmukhi",
  },
  {
    code: "or",
    bcp47: "en-IN",
    nativeName: "ଓଡ଼ିଆ",
    englishName: "Odia",
    dir: "ltr",
    isIndic: true,
    fontClass: "font-oriya",
  },
  {
    code: "ur",
    bcp47: "en-IN",
    nativeName: "اردو",
    englishName: "Urdu",
    dir: "rtl",
    isIndic: true,
    fontClass: "font-urdu",
  },
];

export function getLanguageConfig(code: string): LanguageConfig {
  return (
    SUPPORTED_LANGUAGES.find((l) => l.code === code) ?? SUPPORTED_LANGUAGES[0]
  );
}
