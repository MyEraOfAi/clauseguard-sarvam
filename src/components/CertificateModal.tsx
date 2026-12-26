"use client";

import { Printer, ShieldCheck, X } from "lucide-react";
import type { AuditReport, ParsedDocument } from "@/types/audit";

interface CertificateModalProps {
  open: boolean;
  onClose: () => void;
  report: AuditReport;
  document: ParsedDocument;
}

export function CertificateModal({
  open,
  onClose,
  report,
  document,
}: CertificateModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
      <div className="w-full max-w-2xl overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-1)] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-5 py-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
            <ShieldCheck className="h-4 w-4 text-[var(--accent-seal)]" strokeWidth={1.5} />
            <span>Verified Consent &amp; Audit Certificate</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--text-primary)] px-3 text-xs font-semibold text-[var(--bg-canvas)] hover:opacity-90 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Print / Save PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
              aria-label="Close certificate"
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        <div id="certificate-print-area" className="max-h-[75dvh] overflow-y-auto p-6 space-y-4 text-xs">
          <div className="flex items-start justify-between border-b border-[var(--border-subtle)] pb-4">
            <div>
              <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                ClauseGuard Audit Certificate
              </h3>
              <p className="mt-0.5 text-[var(--text-secondary)]">
                {document.projectTitle}
              </p>
              <p className="text-[var(--text-muted)]">{document.location}</p>
            </div>
            <div className="text-right">
              <span className="inline-block rounded border border-[var(--accent-trap)]/40 bg-[var(--accent-trap-tint)] px-2.5 py-1 font-mono font-semibold tabular-nums text-[var(--accent-trap)]">
                Risk: {report.overallRiskScore}/100 ({report.riskVerdict})
              </span>
              <p className="mt-1 font-mono text-[10px] tabular-nums text-[var(--text-muted)]">
                {new Date(report.timestamp).toLocaleString()}
              </p>
            </div>
          </div>

          <p className="leading-relaxed text-[var(--text-primary)]">
            {report.summaryEn}
          </p>
          <p className="leading-[1.7] text-[var(--text-secondary)]">
            {report.summaryTe}
          </p>

          <div className="space-y-2 pt-2">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Verified Findings
            </p>
            {report.claims.map((c) => (
              <div
                key={c.id}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5"
              >
                <div className="flex justify-between font-mono font-semibold">
                  <span className="uppercase text-[var(--accent-seal)]">
                    {c.type}
                  </span>
                  <span className="text-[var(--text-muted)]">Page {c.page}</span>
                </div>
                <p className="mt-1 text-[var(--text-primary)]">{c.claim}</p>
                <p className="mt-0.5 text-[var(--text-secondary)]">
                  {c.pdfClause}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] p-3 font-mono text-[10px] text-[var(--text-secondary)] break-all">
            <span className="text-[var(--text-muted)]">
              SHA-256 Certificate Hash:{" "}
            </span>
            {report.certificateHash}
          </div>
        </div>
      </div>
    </div>
  );
}
