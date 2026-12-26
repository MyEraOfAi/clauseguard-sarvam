"use client";

import { useState } from "react";
import { Check, Copy, Share2, X } from "lucide-react";
import type { AuditReport, ParsedDocument } from "@/types/audit";

interface ShareSummaryModalProps {
  open: boolean;
  onClose: () => void;
  report: AuditReport;
  document: ParsedDocument;
  shareUrl: string;
}

export function ShareSummaryModal({
  open,
  onClose,
  report,
  document,
  shareUrl,
}: ShareSummaryModalProps) {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const topFlags = report.claims
    .filter((c) => c.type !== "compliant")
    .slice(0, 3);

  const whatsappText = [
    `*ClauseGuard Audit Alert — ${document.projectTitle}*`,
    `Risk Score: *${report.overallRiskScore}/100 (${report.riskVerdict})*`,
    "",
    "*Top Red Flags:*",
    ...topFlags.map((f, i) => `${i + 1}. ${f.explanationEn}`),
    "",
    `SHA-256 Seal: ${report.certificateHash.slice(0, 22)}...`,
    `Report: ${shareUrl}`,
  ].join("\n");

  function handleCopy() {
    if (typeof window === "undefined") return;
    void navigator.clipboard.writeText(whatsappText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-1)] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-5 py-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
            <Share2 className="h-4 w-4 text-[var(--accent-seal)]" strokeWidth={1.5} />
            <span>Shareable Audit Summary</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
            aria-label="Close share modal"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          <div className="flex items-start justify-between gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] p-3.5">
            <div>
              <p className="font-semibold text-[var(--text-primary)]">
                {document.projectTitle}
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                {document.location}
              </p>
            </div>
            <span className="shrink-0 rounded border border-[var(--accent-trap)]/40 bg-[var(--accent-trap-tint)] px-2.5 py-1 font-mono text-[11px] font-semibold tabular-nums text-[var(--accent-trap)]">
              {report.overallRiskScore}/100 · {report.riskVerdict}
            </span>
          </div>

          <div className="space-y-2">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Top {topFlags.length} Red Flags
            </p>
            {topFlags.map((flag, idx) => (
              <div
                key={flag.id}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] p-2.5"
              >
                <p className="font-medium text-[var(--text-primary)]">
                  {idx + 1}. {flag.explanationEn}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] p-3 space-y-1.5 font-mono text-[10px]">
            <p className="text-[var(--text-secondary)] break-all">
              <span className="text-[var(--text-muted)]">SHA-256: </span>
              {report.certificateHash}
            </p>
            <p className="text-[var(--accent-seal)] break-all">
              <span className="text-[var(--text-muted)]">Link: </span>
              {shareUrl}
            </p>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--text-primary)] px-4 text-xs font-semibold text-[var(--bg-canvas)] hover:opacity-90 cursor-pointer"
          >
            {copied ? (
              <Check className="h-4 w-4 text-[var(--accent-safe)]" strokeWidth={1.5} />
            ) : (
              <Copy className="h-4 w-4" strokeWidth={1.5} />
            )}
            <span>
              {copied ? "Copied WhatsApp Summary" : "Copy WhatsApp Summary"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
