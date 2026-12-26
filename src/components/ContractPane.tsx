"use client";

import { useEffect } from "react";
import { AlertTriangle, FileText, ShieldAlert } from "lucide-react";
import type { ParsedDocument } from "@/types/audit";

interface ContractPaneProps {
  document: ParsedDocument | null;
  activeTrapId: string | null;
  activePage: number | null;
}

function renderFormattedLine(line: string, idx: number) {
  const trimmed = line.trim();
  if (!trimmed) return <div key={idx} className="h-1.5" />;

  if (trimmed.startsWith("# ")) {
    return (
      <h3
        key={idx}
        className="text-xs font-semibold tracking-wide uppercase text-[var(--text-primary)]"
      >
        {trimmed.slice(2)}
      </h3>
    );
  }
  if (trimmed.startsWith("## ")) {
    return (
      <h4
        key={idx}
        className="pt-1 text-xs font-semibold text-[var(--accent-seal)]"
      >
        {trimmed.slice(3)}
      </h4>
    );
  }

  const parts = trimmed.split(/(\*\*[^*]+\*\*)/g);
  return (
    <p key={idx} className="text-xs leading-relaxed text-[var(--text-secondary)]">
      {parts.map((part, pIdx) =>
        part.startsWith("**") && part.endsWith("**") ? (
          <strong key={pIdx} className="font-semibold text-[var(--text-primary)]">
            {part.slice(2, -2)}
          </strong>
        ) : (
          part
        )
      )}
    </p>
  );
}

export function ContractPane({
  document,
  activeTrapId,
  activePage,
}: ContractPaneProps) {
  useEffect(() => {
    if (activeTrapId) {
      const el = window.document.getElementById(`trap-${activeTrapId}`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
    } else if (activePage) {
      const el = window.document.getElementById(`page-${activePage}`);
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [activeTrapId, activePage]);

  return (
    <section className="flex h-full flex-col overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] shadow-[var(--shadow-subtle)]">
      <header className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-4 py-3">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-[var(--accent-seal)]" strokeWidth={1.5} />
          <h2 className="text-xs font-semibold text-[var(--text-primary)]">
            Signed Agreement &amp; Fee Tables
          </h2>
        </div>
        {document && (
          <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] px-2 py-0.5 font-mono text-[11px] tabular-nums text-[var(--text-secondary)]">
            {document.totalPages} Pages
          </span>
        )}
      </header>

      {!document ? (
        <div className="flex flex-1 flex-col items-center justify-center p-6 text-center text-[var(--text-muted)]">
          <FileText className="mb-3 h-8 w-8 opacity-40" strokeWidth={1.5} />
          <p className="text-xs font-semibold text-[var(--text-primary)]">
            No Agreement Loaded
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Upload a contract PDF/image and call audio to begin live parsing.
          </p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] p-3">
            <p className="text-xs font-semibold text-[var(--accent-seal)]">
              {document.projectTitle}
            </p>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              {document.location}
            </p>
            <p className="mt-1 font-mono text-[11px] text-[var(--text-muted)]">
              {document.fileName}
            </p>
          </div>

          {document.extractedTrapClauses.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-trap)]">
                <ShieldAlert className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>
                  Extracted Trap Clauses ({document.extractedTrapClauses.length})
                </span>
              </div>
              {document.extractedTrapClauses.map((trap) => {
                const isSelected = activeTrapId === trap.id;
                return (
                  <div
                    key={trap.id}
                    id={`trap-${trap.id}`}
                    className={`rounded-lg border p-3 transition-all ${
                      isSelected
                        ? "border-[var(--accent-trap)] bg-[var(--accent-trap-tint)] ring-1 ring-[var(--accent-trap)]"
                        : "border-[var(--accent-trap)]/30 bg-[var(--accent-trap-tint)]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-trap)]">
                        <AlertTriangle className="h-3.5 w-3.5" strokeWidth={1.5} />
                        Clause {trap.clauseNumber}: {trap.title}
                      </span>
                      <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-[var(--text-secondary)]">
                        Pg {trap.page}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-primary)]">
                      {trap.rawText}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          <div className="space-y-3 pt-1">
            {document.pages.map((page) => {
              const isPageHighlighted =
                activePage === page.pageNumber && !activeTrapId;
              return (
                <div
                  key={page.pageNumber}
                  id={`page-${page.pageNumber}`}
                  className={`rounded-lg border p-3.5 transition-all ${
                    isPageHighlighted
                      ? "border-[var(--accent-seal)] bg-[var(--bg-surface-2)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-surface-2)]"
                  }`}
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-2 py-0.5 font-mono text-[10px] tabular-nums text-[var(--text-secondary)]">
                      Page {page.pageNumber}
                    </span>
                  </div>
                  <div className="space-y-1">
                    {page.markdown
                      .split("\n")
                      .map((line, lIdx) => renderFormattedLine(line, lIdx))}
                  </div>

                  {page.tables.map((table) => (
                    <div key={table.title} className="mt-3 overflow-x-auto">
                      <p className="mb-1.5 text-[11px] font-semibold text-[var(--accent-seal)]">
                        {table.title}
                      </p>
                      <table className="w-full border-collapse text-left text-[11px]">
                        <thead>
                          <tr className="border-b border-[var(--border-strong)] bg-[var(--bg-surface-2)] text-[var(--text-secondary)]">
                            {table.headers.map((h) => (
                              <th key={h} className="px-2 py-1.5 font-semibold">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {table.rows.map((row, idx) => {
                            const isTrapRow = row.some(
                              (cell) =>
                                cell.includes("168 Sq. Yards") ||
                                cell.includes("₹2,50,000") ||
                                cell.includes("Mandatory Extra")
                            );
                            return (
                              <tr
                                key={idx}
                                className={`border-b border-[var(--border-subtle)] ${
                                  isTrapRow
                                    ? "bg-[var(--accent-trap-tint)] font-medium text-[var(--accent-trap)]"
                                    : "text-[var(--text-primary)]"
                                }`}
                              >
                                {row.map((cell, cIdx) => (
                                  <td
                                    key={cIdx}
                                    className="px-2 py-1.5 font-mono tabular-nums"
                                  >
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
