"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  FileSearch,
  Lock,
  Mic,
  Minus,
  Scale,
  ShieldCheck,
  Volume2,
} from "lucide-react";
import { TopControls } from "@/components/TopControls";

const PREVIEW_COPY = {
  en: {
    label: "English",
    text: "CRITICAL (84/100): Spoken promise of 200 sq yds & zero dev fees contradicts Clause 1.2 (168 sq yds net) and Clause 4.5 (₹2,50,000 mandatory fee).",
    lang: "en-IN",
  },
  te: {
    label: "తెలుగు",
    text: "తీవ్రమైన హెచ్చరిక (84/100): 200 గజాలు మరియు అదనపు ఫీజులు లేవని బ్రోకర్ చెప్పిన మాటలకు విరుద్ధంగా క్లాజ్ 4.5 లో ₹2,50,000 ఫీజు ఉంది.",
    lang: "te-IN",
  },
  hi: {
    label: "हिन्दी",
    text: "गंभीर जोखिम (84/100): ब्रोकर के 200 वर्ग गज और शून्य शुल्क के वादे के विपरीत, क्लॉज 4.5 में ₹2,50,000 का अनिवार्य शुल्क छिपा है।",
    lang: "hi-IN",
  },
} as const;

export default function LandingPage() {
  const [previewLang, setPreviewLang] = useState<"en" | "te" | "hi">("en");
  const [playing, setPlaying] = useState(false);

  function handlePreviewAudio() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    setPlaying(true);
    const u = new SpeechSynthesisUtterance(PREVIEW_COPY[previewLang].text);
    u.lang = PREVIEW_COPY[previewLang].lang;
    u.onend = () => setPlaying(false);
    u.onerror = () => setPlaying(false);
    window.speechSynthesis.speak(u);
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Hairline Sticky Navbar */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-1)] text-[var(--accent-seal)]">
              <ShieldCheck className="h-4 w-4" strokeWidth={1.5} />
            </div>
            <span className="font-display text-sm font-semibold tracking-[-0.02em]">
              ClauseGuard
            </span>
          </Link>

          <nav className="hidden items-center gap-6 text-xs font-medium text-[var(--text-secondary)] md:flex">
            <a href="#pipeline" className="hover:text-[var(--text-primary)]">
              Pipeline
            </a>
            <a href="#comparison" className="hover:text-[var(--text-primary)]">
              Comparison
            </a>
            <a href="#security" className="hover:text-[var(--text-primary)]">
              Security
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <TopControls />
            <Link
              href="/login"
              className="hidden sm:inline-flex h-9 items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] px-3.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--text-primary)] px-3.5 text-xs font-semibold text-[var(--bg-canvas)] hover:opacity-90 transition-opacity"
            >
              <span>Open Workspace</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-14 pb-24 sm:px-6 lg:pt-20">
        {/* Editorial Hero */}
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] px-3 py-1 text-[11px] font-medium text-[var(--text-secondary)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-seal)]" />
              <span>Indian Real Estate Legal-Tech · Sarvam AI Verified</span>
            </div>

            <h1 className="font-display text-4xl font-semibold tracking-[-0.03em] leading-[1.08] sm:text-5xl lg:text-[54px]">
              Catch hidden contract traps{" "}
              <span className="font-serif-display italic font-normal text-[var(--accent-seal)]">
                before you sign.
              </span>
            </h1>

            <p className="max-w-xl text-sm sm:text-[15px] leading-[1.6] text-[var(--text-secondary)]">
              Brokers promise zero road deductions and all-inclusive pricing on
              Telugu, Hindi, or Tenglish calls—while fine print hides{" "}
              <span className="font-mono tabular-nums text-[var(--text-primary)]">
                ₹2,50,000
              </span>{" "}
              fees and{" "}
              <span className="font-mono tabular-nums text-[var(--text-primary)]">
                15%
              </span>{" "}
              forfeiture penalties. ClauseGuard audits every spoken assurance
              against every printed clause in seconds.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/signup"
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-[var(--text-primary)] px-5 text-xs font-semibold text-[var(--bg-canvas)] hover:opacity-90 transition-opacity"
              >
                <span>Start Free Audit</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </Link>
              <Link
                href="/login"
                className="inline-flex h-11 items-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-1)] px-5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors"
              >
                Sign In to Workspace
              </Link>
            </div>
          </motion.div>

          {/* Architectural Preview Card */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-1)] p-5 shadow-[var(--shadow-subtle)] space-y-4">
              <div className="flex items-start justify-between border-b border-[var(--border-subtle)] pb-3.5">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                    Plot #47 · Bhogapuram Audit
                  </p>
                  <p className="mt-0.5 text-sm font-semibold">
                    200 Sq. Yds Corner Plot
                  </p>
                </div>
                <span className="rounded-md border border-[var(--accent-trap)]/30 bg-[var(--accent-trap-tint)] px-2.5 py-1 font-mono text-xs font-semibold tabular-nums text-[var(--accent-trap)]">
                  84/100 CRITICAL
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] p-3">
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    Hidden Dev Fee
                  </p>
                  <p className="mt-1 font-mono text-base font-semibold tabular-nums text-[var(--accent-trap)]">
                    ₹2,50,000
                  </p>
                </div>
                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] p-3">
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    Net Usable Area
                  </p>
                  <p className="mt-1 font-mono text-base font-semibold tabular-nums text-[var(--accent-warn)]">
                    168 Sq. Yds
                  </p>
                </div>
              </div>

              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-[var(--text-secondary)]">
                    Bilingual Audio Summary
                  </span>
                  <div className="inline-flex rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] p-0.5 text-[11px]">
                    {(["en", "te", "hi"] as const).map((code) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => setPreviewLang(code)}
                        className={`rounded px-2 py-0.5 font-medium transition-colors cursor-pointer ${
                          previewLang === code
                            ? "bg-[var(--text-primary)] text-[var(--bg-canvas)]"
                            : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        {PREVIEW_COPY[code].label}
                      </button>
                    ))}
                  </div>
                </div>

                <p className="text-xs leading-[1.7] text-[var(--text-primary)]">
                  {PREVIEW_COPY[previewLang].text}
                </p>

                <button
                  type="button"
                  onClick={handlePreviewAudio}
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[var(--accent-seal)]/40 bg-[var(--bg-surface-2)] px-3 text-xs font-semibold text-[var(--accent-seal)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer"
                >
                  <Volume2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>
                    {playing ? "Speaking Summary..." : "Play Regional Summary"}
                  </span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* 4-Step Sarvam Pipeline */}
        <section id="pipeline" className="mt-24 space-y-6">
          <div className="flex flex-col justify-between gap-2 border-b border-[var(--border-subtle)] pb-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent-seal)]">
                Verification Architecture
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold tracking-[-0.02em]">
                Four-stage sovereign AI pipeline
              </h2>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              Strict Zod validation on every upstream model response.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--border-subtle)] sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: FileSearch,
                model: "sarvam-vision-v1",
                title: "01. Parse Agreement",
                desc: "Extracts Schedule A/B fee tables, road deductions, and cancellation clauses.",
              },
              {
                icon: Mic,
                model: "saaras:v4",
                title: "02. Diarize Call",
                desc: "Transcribes speaker-diarized Telugu, Hindi, and Tenglish broker promises.",
              },
              {
                icon: Scale,
                model: "sarvam-prism + 105b",
                title: "03. Cross-Check",
                desc: "Calibrates confidence scores and flags <0.75 items for manual review.",
              },
              {
                icon: Volume2,
                model: "bulbul:v4-flash",
                title: "04. Voice Seal",
                desc: "Delivers spoken regional warnings with a SHA-256 verification certificate.",
              },
            ].map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.model}
                  className="bg-[var(--bg-surface-1)] p-5 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <Icon
                      className="h-4 w-4 text-[var(--accent-seal)]"
                      strokeWidth={1.5}
                    />
                    <span className="font-mono text-[10px] text-[var(--text-muted)]">
                      {step.model}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold">{step.title}</h3>
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    {step.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Minimalist Comparison Table */}
        <section id="comparison" className="mt-20 space-y-4">
          <h2 className="font-display text-2xl font-semibold tracking-[-0.02em]">
            Manual review vs. ClauseGuard
          </h2>

          <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-1)]">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-2)] text-[var(--text-secondary)]">
                  <th className="px-4 py-3 font-medium">Dimension</th>
                  <th className="px-4 py-3 font-medium">Traditional Review</th>
                  <th className="px-4 py-3 font-medium text-[var(--accent-safe)]">
                    ClauseGuard
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {[
                  ["Turnaround Time", "3–5 business days", "Under 30 seconds"],
                  ["Typical Cost", "₹15,000+ per draft", "Zero-waste metered API"],
                  [
                    "Verbal Call Cross-Check",
                    "Never checked",
                    "Diarized Tenglish / Hindi / EN",
                  ],
                  [
                    "Audit Proof",
                    "Verbal feedback",
                    "Printable SHA-256 certificate",
                  ],
                ].map(([dim, trad, cg]) => (
                  <tr key={dim}>
                    <td className="px-4 py-3 font-medium">{dim}</td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">
                      <span className="inline-flex items-center gap-1.5">
                        <Minus className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                        {trad}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium">
                      <span className="inline-flex items-center gap-1.5">
                        <Check className="h-3.5 w-3.5 text-[var(--accent-safe)]" />
                        {cg}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Security Footer */}
        <footer
          id="security"
          className="mt-20 flex flex-col items-start justify-between gap-4 border-t border-[var(--border-subtle)] pt-8 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center"
        >
          <div className="flex items-center gap-2">
            <Lock
              className="h-3.5 w-3.5 text-[var(--accent-safe)]"
              strokeWidth={1.5}
            />
            <span>
              Supabase RLS isolation · Private signed URLs · Zero training on
              your contracts
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="hover:text-[var(--text-primary)]">
              Dashboard
            </Link>
            <Link href="/login" className="hover:text-[var(--text-primary)]">
              Sign In
            </Link>
          </div>
        </footer>
      </main>
    </div>
  );
}
