"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileJson,
  Loader2,
  MessageSquare,
  Scale,
  ShieldAlert,
  Volume2,
  XCircle,
} from "lucide-react";
import type {
  AuditClaim,
  AuditReport,
  SpeakSummaryResponse,
} from "@/types/audit";

interface AuditMatrixPaneProps {
  report: AuditReport | null;
  activeClaimId: string | null;
  onSelectClaim: (claim: AuditClaim) => void;
  onOpenCertificate: () => void;
}

function getCounterMessage(
  claim: AuditClaim,
  lang: "en" | "te"
): string {
  if (lang === "te") {
    return `సార్, ఒప్పంద పత్రం పేజీ ${claim.page} (${claim.pdfClause.split(":")[0]}) లో ఉన్న నిబంధన ఫోన్‌లో మీరు చెప్పిన మాటలకు విరుద్ధంగా ఉంది. సంతకం చేసే ముందు దీనిని లిఖితపూర్వకంగా సవరించండి.`;
  }
  return `Hi, Page ${claim.page} (${claim.pdfClause.split(":")[0]}) contradicts what was promised on the call. Please issue a written addendum correcting this before we proceed.`;
}

export function AuditMatrixPane({
  report,
  activeClaimId,
  onSelectClaim,
  onOpenCertificate,
}: AuditMatrixPaneProps) {
  const [lang, setLang] = useState<"en" | "te">("en");
  const [speaking, setSpeaking] = useState(false);
  const [copiedClaimId, setCopiedClaimId] = useState<string | null>(null);

  function handleCopyWhatsApp(
    e: React.MouseEvent,
    claim: AuditClaim
  ) {
    e.stopPropagation();
    const msg = getCounterMessage(claim, lang);
    if (typeof window !== "undefined") {
      void navigator.clipboard.writeText(msg);
    }
    setCopiedClaimId(claim.id);
    setTimeout(() => setCopiedClaimId(null), 2000);
  }

  async function handlePlayTeluguSummary() {
    if (!report || speaking) return;
    setSpeaking(true);
    try {
      const targetLang = lang === "te" ? "te-IN" : "en-IN";
      const textToSpeak = lang === "te" ? report.summaryTe : report.summaryEn;
      const res = await fetch("/api/speak-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportId: report.reportId,
          language: "te-IN",
          text: report.summaryTe,
        }),
      });

      if (res.ok) {
        const data = (await res.json()) as SpeakSummaryResponse;
        if (data.audioBase64) {
          const audio = new Audio(
            `data:${data.mimeType};base64,${data.audioBase64}`
          );
          audio.onended = () => setSpeaking(false);
          audio.onerror = () => setSpeaking(false);
          await audio.play();
          return;
        }
      }

      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(textToSpeak);
        utterance.lang = targetLang;
        utterance.onend = () => setSpeaking(false);
        utterance.onerror = () => setSpeaking(false);
        window.speechSynthesis.speak(utterance);
      } else {
        setSpeaking(false);
      }
    } catch {
      setSpeaking(false);
    }
  }

  function handleExportJson() {
    if (!report) return;
    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${report.reportId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const score = report?.overallRiskScore ?? 0;
  const dashOffset = circumference - (score / 100) * circumference;

  return (
    <section className="flex h-full flex-col overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] shadow-[var(--shadow-subtle)]">
      <header className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-4 py-3">
        <div className="flex items-center gap-2">
          <Scale className="h-4 w-4 text-[var(--accent-safe)]" strokeWidth={1.5} />
          <h2 className="text-xs font-semibold text-[var(--text-primary)]">
            Sarvam Prism Verdict
          </h2>
        </div>

        <div className="inline-flex rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] p-0.5 text-[11px]">
          <button
            type="button"
            onClick={() => setLang("en")}
            className={`rounded px-2 py-0.5 font-medium transition-colors cursor-pointer ${
              lang === "en"
                ? "bg-[var(--text-primary)] text-[var(--bg-canvas)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => setLang("te")}
            className={`rounded px-2 py-0.5 font-medium transition-colors cursor-pointer ${
              lang === "te"
                ? "bg-[var(--text-primary)] text-[var(--bg-canvas)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            తెలుగు
          </button>
        </div>
      </header>

      {!report ? (
        <div className="flex flex-1 flex-col items-center justify-center p-6 text-center text-[var(--text-muted)]">
          <Scale className="mb-3 h-8 w-8 opacity-40" strokeWidth={1.5} />
          <p className="text-xs font-semibold text-[var(--text-primary)]">
            Waiting for Audit
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Cross-check matrix and risk dial will appear here.
          </p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="rounded-xl border border-[var(--accent-trap)]/30 bg-[var(--accent-trap-tint)] p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="relative h-20 w-20 shrink-0">
                  <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80">
                    <circle
                      cx="40"
                      cy="40"
                      r={radius}
                      stroke="var(--border-strong)"
                      strokeWidth="6"
                      fill="none"
                    />
                    <motion.circle
                      cx="40"
                      cy="40"
                      r={radius}
                      stroke="var(--accent-trap)"
                      strokeWidth="6"
                      strokeLinecap="round"
                      fill="none"
                      strokeDasharray={circumference}
                      initial={{ strokeDashoffset: circumference }}
                      animate={{ strokeDashoffset: dashOffset }}
                      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-mono text-lg font-bold tabular-nums text-[var(--accent-trap)]">
                      {score}
                    </span>
                    <span className="text-[9px] text-[var(--text-muted)]">
                      /100
                    </span>
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-trap)]">
                    Contract Risk Score
                  </p>
                  <span className="mt-1 inline-block rounded border border-[var(--accent-trap)]/40 bg-[var(--bg-surface-1)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--accent-trap)]">
                    {report.riskVerdict}
                  </span>
                </div>
              </div>
            </div>

            <p className="mt-3 text-xs leading-[1.65] text-[var(--text-primary)]">
              {lang === "te" ? report.summaryTe : report.summaryEn}
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handlePlayTeluguSummary}
                disabled={speaking}
                className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[var(--accent-seal)] px-3 text-xs font-semibold text-zinc-950 hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer"
              >
                {speaking ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                )}
                <span>
                  {speaking ? "Speaking..." : "Play Regional Summary"}
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenCertificate}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-1)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Certificate</span>
              </button>

              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-1)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
                title="Export JSON"
              >
                <FileJson className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Click any claim to sync Contract &amp; Call ({report.claims.length})
            </p>

            {report.claims.map((claim, idx) => {
              const isSelected = activeClaimId === claim.id;
              const confidencePct = Math.round(claim.prismConfidence * 100);
              const needsReview = claim.prismConfidence < 0.75;
              const badge = needsReview
                ? {
                    label: "NEEDS REVIEW",
                    cls: "border-[var(--accent-warn)]/40 bg-[var(--accent-warn-tint)] text-[var(--accent-warn)]",
                    bar: "bg-[var(--accent-warn)]",
                    icon: ShieldAlert,
                  }
                : claim.type === "contradiction"
                  ? {
                      label: "CONTRADICTION",
                      cls: "border-[var(--accent-trap)]/40 bg-[var(--accent-trap-tint)] text-[var(--accent-trap)]",
                      bar: "bg-[var(--accent-trap)]",
                      icon: XCircle,
                    }
                  : claim.type === "omission"
                    ? {
                        label: "OMISSION",
                        cls: "border-[var(--accent-warn)]/40 bg-[var(--accent-warn-tint)] text-[var(--accent-warn)]",
                        bar: "bg-[var(--accent-warn)]",
                        icon: ShieldAlert,
                      }
                    : {
                        label: "COMPLIANT",
                        cls: "border-[var(--accent-safe)]/40 bg-[var(--accent-safe-tint)] text-[var(--accent-safe)]",
                        bar: "bg-[var(--accent-safe)]",
                        icon: CheckCircle2,
                      };
              const Icon = badge.icon;

              return (
                <motion.div
                  key={claim.id}
                  role="button"
                  tabIndex={0}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, delay: idx * 0.04, ease: [0.22, 1, 0.36, 1] }}
                  onClick={() => onSelectClaim(claim)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelectClaim(claim);
                    }
                  }}
                  className={`w-full text-left rounded-lg border p-3 transition-all cursor-pointer ${
                    isSelected
                      ? "border-[var(--accent-seal)] bg-[var(--bg-surface-2)] ring-1 ring-[var(--accent-seal)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-surface-2)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${badge.cls}`}
                    >
                      <Icon className="h-3 w-3" strokeWidth={1.5} />
                      {badge.label}
                    </span>
                    <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                      Pg {claim.page} · {confidencePct}%
                    </span>
                  </div>

                  <p className="mt-2 text-xs font-medium text-[var(--text-primary)]">
                    {claim.claim}
                  </p>
                  <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
                    {claim.pdfClause}
                  </p>

                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface-2)]">
                    <motion.div
                      className={`h-full rounded-full ${badge.bar}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${confidencePct}%` }}
                      transition={{ duration: 0.45, delay: 0.08 + idx * 0.04 }}
                    />
                  </div>

                  <p className="mt-2 text-xs leading-[1.65] text-[var(--text-secondary)]">
                    {lang === "te" ? claim.explanationTe : claim.explanationEn}
                  </p>

                  {claim.type !== "compliant" && (
                    <div className="mt-2.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] p-2.5 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-seal)]">
                          <MessageSquare className="h-3 w-3" strokeWidth={1.5} />
                          <span>What to Say Next</span>
                        </span>
                        <button
                          type="button"
                          onClick={(e) => handleCopyWhatsApp(e, claim)}
                          className="inline-flex min-h-[28px] items-center gap-1 rounded border border-[var(--border-strong)] bg-[var(--bg-surface-2)] px-2 py-0.5 text-[10px] font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
                        >
                          {copiedClaimId === claim.id ? (
                            <Check className="h-3 w-3 text-[var(--accent-safe)]" strokeWidth={1.5} />
                          ) : (
                            <Copy className="h-3 w-3" strokeWidth={1.5} />
                          )}
                          <span>
                            {copiedClaimId === claim.id
                              ? "Copied"
                              : "Copy for WhatsApp"}
                          </span>
                        </button>
                      </div>
                      <p className="text-[11px] leading-[1.6] text-[var(--text-primary)]">
                        {getCounterMessage(claim, lang)}
                      </p>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
