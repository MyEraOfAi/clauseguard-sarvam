"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { MotionConfig } from "framer-motion";
import {
  getLanguageConfig,
  type LanguageConfig,
  type LocaleCode,
} from "@/lib/i18n/languages";
import { CommandPalette } from "@/components/CommandPalette";

type ThemeMode = "dark" | "light";

interface AppContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (t: ThemeMode) => void;
  locale: LocaleCode;
  setLocale: (l: LocaleCode) => void;
  langConfig: LanguageConfig;
  commandOpen: boolean;
  setCommandOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return ctx;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>("dark");
  const [locale, setLocaleState] = useState<LocaleCode>("en");
  const [commandOpen, setCommandOpen] = useState(false);

  const langConfig = getLanguageConfig(locale);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("cg_theme") as ThemeMode | null;
    if (savedTheme === "dark" || savedTheme === "light") {
      setThemeState(savedTheme);
    }
    const savedLocale = window.localStorage.getItem("cg_locale") as LocaleCode | null;
    if (savedLocale) {
      setLocaleState(savedLocale);
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    window.localStorage.setItem("cg_theme", theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute("lang", locale);
    document.documentElement.setAttribute("dir", langConfig.dir);
    window.localStorage.setItem("cg_locale", locale);
  }, [locale, langConfig.dir]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  const setTheme = useCallback((t: ThemeMode) => {
    setThemeState(t);
  }, []);

  const setLocale = useCallback((l: LocaleCode) => {
    setLocaleState(l);
  }, []);

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        setTheme,
        locale,
        setLocale,
        langConfig,
        commandOpen,
        setCommandOpen,
      }}
    >
      <MotionConfig reducedMotion="user">
        <div className={langConfig.fontClass}>{children}</div>
        <CommandPalette
          open={commandOpen}
          onClose={() => setCommandOpen(false)}
          theme={theme}
          onToggleTheme={toggleTheme}
          locale={locale}
          onSelectLocale={setLocale}
        />
      </MotionConfig>
    </AppContext.Provider>
  );
}
