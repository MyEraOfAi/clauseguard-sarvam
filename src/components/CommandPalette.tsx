"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  FileText,
  Globe,
  Home,
  LayoutDashboard,
  LogIn,
  Moon,
  Search,
  Sun,
} from "lucide-react";
import { SUPPORTED_LANGUAGES, type LocaleCode } from "@/lib/i18n/languages";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  theme: "dark" | "light";
  onToggleTheme: () => void;
  locale: LocaleCode;
  onSelectLocale: (code: LocaleCode) => void;
}

export function CommandPalette({
  open,
  onClose,
  theme,
  onToggleTheme,
  locale,
  onSelectLocale,
}: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const actions = useMemo(() => {
    const nav = [
      {
        id: "nav-home",
        label: "Go to Landing Page",
        hint: "/",
        icon: Home,
        run: () => router.push("/"),
      },
      {
        id: "nav-dashboard",
        label: "Open Audits Dashboard",
        hint: "/dashboard",
        icon: LayoutDashboard,
        run: () => router.push("/dashboard"),
      },
      {
        id: "nav-login",
        label: "Sign In / Switch Account",
        hint: "/login",
        icon: LogIn,
        run: () => router.push("/login"),
      },
      {
        id: "toggle-theme",
        label:
          theme === "dark"
            ? "Switch to Notary Ivory (Light Paper Mode)"
            : "Switch to Obsidian Legal (Dark Mode)",
        hint: "Theme",
        icon: theme === "dark" ? Sun : Moon,
        run: () => onToggleTheme(),
      },
    ];

    const langs = SUPPORTED_LANGUAGES.map((l) => ({
      id: `lang-${l.code}`,
      label: `Language: ${l.nativeName} (${l.englishName})`,
      hint: l.code.toUpperCase() + (l.dir === "rtl" ? " · RTL" : ""),
      icon: Globe,
      run: () => onSelectLocale(l.code),
    }));

    const all = [...nav, ...langs];
    if (!query.trim()) return all;
    const q = query.toLowerCase();
    return all.filter(
      (a) =>
        a.label.toLowerCase().includes(q) || a.hint.toLowerCase().includes(q)
    );
  }, [query, router, theme, onToggleTheme, onSelectLocale]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-4 pt-[12vh] backdrop-blur-xs"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-1)] shadow-2xl"
          >
            <div className="flex items-center gap-2.5 border-b border-[var(--border-subtle)] px-4 py-3">
              <Search className="h-4 w-4 text-[var(--text-muted)]" strokeWidth={1.5} />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to view, switch Indian language, or toggle theme..."
                className="flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
              />
              <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-1.5 py-0.5 text-[10px] font-mono text-[var(--text-muted)]">
                ESC
              </kbd>
            </div>

            <div className="max-h-80 overflow-y-auto p-2 space-y-0.5">
              {actions.length === 0 ? (
                <div className="py-8 text-center text-xs text-[var(--text-muted)]">
                  <FileText className="mx-auto mb-2 h-5 w-5 opacity-50" strokeWidth={1.5} />
                  No matching commands
                </div>
              ) : (
                actions.map((action) => {
                  const Icon = action.icon;
                  const isActiveLang = action.id === `lang-${locale}`;
                  return (
                    <button
                      key={action.id}
                      type="button"
                      onClick={() => {
                        action.run();
                        onClose();
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-xs transition-colors cursor-pointer ${
                        isActiveLang
                          ? "bg-[var(--bg-surface-2)] text-[var(--accent-seal)]"
                          : "text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4 text-[var(--text-secondary)]" strokeWidth={1.5} />
                        <span>{action.label}</span>
                      </span>
                      <span className="font-mono text-[10px] text-[var(--text-muted)]">
                        {action.hint}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
