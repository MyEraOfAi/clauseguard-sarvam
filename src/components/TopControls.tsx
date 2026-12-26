"use client";

import { Command, Globe, Moon, Sun } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { SUPPORTED_LANGUAGES, type LocaleCode } from "@/lib/i18n/languages";

export function TopControls() {
  const { theme, toggleTheme, locale, setLocale, setCommandOpen } = useApp();

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => setCommandOpen(true)}
        className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] px-2.5 py-1.5 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer"
        title="Command Palette (Cmd/Ctrl + K)"
      >
        <Command className="h-3.5 w-3.5" strokeWidth={1.5} />
        <span className="font-mono text-[11px]">K</span>
      </button>

      <div className="relative inline-flex items-center">
        <Globe
          className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[var(--text-secondary)]"
          strokeWidth={1.5}
        />
        <select
          aria-label="Select Indian language"
          value={locale}
          onChange={(e) => setLocale(e.target.value as LocaleCode)}
          className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] pl-8 pr-2.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] focus:border-[var(--accent-seal)] focus:outline-none cursor-pointer"
        >
          {SUPPORTED_LANGUAGES.map((l) => (
            <option key={l.code} value={l.code}>
              {l.nativeName}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        onClick={toggleTheme}
        aria-label={
          theme === "dark"
            ? "Switch to Notary Ivory light mode"
            : "Switch to Obsidian dark mode"
        }
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
      >
        {theme === "dark" ? (
          <Sun className="h-4 w-4" strokeWidth={1.5} />
        ) : (
          <Moon className="h-4 w-4" strokeWidth={1.5} />
        )}
      </button>
    </div>
  );
}
