"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  ExternalLink,
  FileWarning,
  IndianRupee,
  Loader2,
  LogOut,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Upload,
} from "lucide-react";
import { CustomDealModal } from "@/components/CustomDealModal";
import { TopControls } from "@/components/TopControls";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type {
  AuditListItem,
  AuditReport,
  CallTranscript,
  ParsedDocument,
} from "@/types/audit";

export default function DashboardPage() {
  const router = useRouter();
  const [audits, setAudits] = useState<AuditListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pipelineStage, setPipelineStage] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<string>("ALL");
  const [customOpen, setCustomOpen] = useState(false);

  async function fetchAudits() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/audits");
      const data = (await res.json()) as {
        audits?: AuditListItem[];
        error?: string;
      };
      if (!res.ok) {
        setError(data.error ?? "Failed to load audits");
        setAudits([]);
        return;
      }
      setAudits(data.audits ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load audits");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void fetchAudits();
  }, []);

  const filtered = useMemo(() => {
    return audits.filter((a) => {
      const matchesQuery =
        a.title.toLowerCase().includes(query.toLowerCase()) ||
        a.location.toLowerCase().includes(query.toLowerCase());
      const matchesFilter = filter === "ALL" || a.riskVerdict === filter;
      return matchesQuery && matchesFilter;
    });
  }, [audits, query, filter]);

  const totalFeesFlagged = useMemo(
    () => audits.reduce((acc, a) => acc + (a.hiddenFeesInr || 0), 0),
    [audits]
  );

  const highRiskCount = useMemo(
    () =>
      audits.filter(
        (a) => a.riskVerdict === "CRITICAL" || a.riskVerdict === "HIGH"
      ).length,
    [audits]
  );

  const avgRiskScore = useMemo(() => {
    if (audits.length === 0) return 0;
    const sum = audits.reduce((acc, a) => acc + a.riskScore, 0);
    return Math.round(sum / audits.length);
  }, [audits]);

  async function handleDelete(id: string) {
    const res = await fetch(`/api/audits/${id}`, { method: "DELETE" });
    if (res.ok) {
      void fetchAudits();
    }
  }

  async function handleSignOut() {
    const supabase = createSupabaseBrowserClient();
    await supabase?.auth.signOut();
    router.push("/login");
  }

  async function handleCustomDealSubmit(docFile: File, audioFile: File) {
    setError(null);
    try {
      setPipelineStage("Uploading files to private Supabase Storage...");
      const uploadForm = new FormData();
      uploadForm.append("file", docFile);
      uploadForm.append("audio", audioFile);

      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: uploadForm,
      });
      const uploadData = (await uploadRes.json()) as {
        auditId?: string;
        docStoragePath?: string;
        audioStoragePath?: string;
        error?: string;
      };
      if (!uploadRes.ok || !uploadData.auditId) {
        throw new Error(uploadData.error ?? "Upload failed");
      }

      setPipelineStage("Sarvam Vision v1 → Parsing Agreement...");
      const docForm = new FormData();
      docForm.append("file", docFile);
      docForm.append("auditId", uploadData.auditId);
      const docRes = await fetch("/api/parse-doc", {
        method: "POST",
        body: docForm,
      });
      if (!docRes.ok) {
        const e = (await docRes.json()) as { error?: string };
        throw new Error(e.error ?? "Document parsing failed");
      }
      const parsedDoc = (await docRes.json()) as ParsedDocument;

      setPipelineStage("Sarvam Saaras v4 → Transcribing Call...");
      const audioForm = new FormData();
      audioForm.append("audio", audioFile);
      audioForm.append("auditId", uploadData.auditId);
      const callRes = await fetch("/api/transcribe-call", {
        method: "POST",
        body: audioForm,
      });
      if (!callRes.ok) {
        const e = (await callRes.json()) as { error?: string };
        throw new Error(e.error ?? "Call transcription failed");
      }
      const parsedCall = (await callRes.json()) as CallTranscript;

      setPipelineStage("Sarvam 105B + Prism → Auditing & Sealing SHA-256...");
      const auditRes = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          auditId: uploadData.auditId,
          document: parsedDoc,
          transcript: parsedCall,
          docStoragePath: uploadData.docStoragePath,
          audioStoragePath: uploadData.audioStoragePath,
        }),
      });
      if (!auditRes.ok) {
        const e = (await auditRes.json()) as { error?: string };
        throw new Error(e.error ?? "Audit failed");
      }
      (await auditRes.json()) as AuditReport;

      router.push(`/audit/${uploadData.auditId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Live audit pipeline failed");
    } finally {
      setPipelineStage(null);
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-1)] text-[var(--accent-seal)]">
              <ShieldCheck className="h-4 w-4" strokeWidth={1.5} />
            </div>
            <span className="font-display text-sm font-semibold">
              ClauseGuard
            </span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <TopControls />

            <button
              type="button"
              onClick={() => setCustomOpen(true)}
              disabled={Boolean(pipelineStage)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--text-primary)] px-3.5 text-xs font-semibold text-[var(--bg-canvas)] hover:opacity-90 disabled:opacity-60 cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>New Audit</span>
            </button>

            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>

        {pipelineStage && (
          <div className="flex items-center justify-center gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-4 py-2 font-mono text-xs text-[var(--accent-safe)]">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            <span>{pipelineStage}</span>
          </div>
        )}
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
        {error && (
          <div className="rounded-lg border border-[var(--accent-trap)]/30 bg-[var(--accent-trap-tint)] px-4 py-3 text-xs text-[var(--accent-trap)]">
            {error}
          </div>
        )}

        {/* Hairline KPI Strip */}
        <section className="grid grid-cols-2 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--border-subtle)] gap-px lg:grid-cols-4">
          <div className="bg-[var(--bg-surface-1)] p-4">
            <p className="text-[11px] text-[var(--text-secondary)]">
              Total Audits
            </p>
            <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums">
              {audits.length}
            </p>
          </div>
          <div className="bg-[var(--bg-surface-1)] p-4">
            <p className="text-[11px] text-[var(--text-secondary)]">
              Fees Flagged
            </p>
            <p className="mt-1.5 flex items-center gap-1 font-mono text-2xl font-semibold tabular-nums text-[var(--accent-warn)]">
              <IndianRupee className="h-4 w-4" strokeWidth={1.5} />
              {totalFeesFlagged.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="bg-[var(--bg-surface-1)] p-4">
            <p className="text-[11px] text-[var(--text-secondary)]">
              Critical Deals
            </p>
            <p className="mt-1.5 flex items-center gap-1.5 font-mono text-2xl font-semibold tabular-nums text-[var(--accent-trap)]">
              <ShieldAlert className="h-4 w-4" strokeWidth={1.5} />
              {highRiskCount}
            </p>
          </div>
          <div className="bg-[var(--bg-surface-1)] p-4">
            <p className="text-[11px] text-[var(--text-secondary)]">Avg Risk</p>
            <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[var(--accent-safe)]">
              {avgRiskScore}/100
            </p>
          </div>
        </section>

        {/* Search & Filter */}
        <section className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search
              className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[var(--text-muted)]"
              strokeWidth={1.5}
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search plot, project, or city..."
              className="h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] pl-9 pr-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-seal)] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5 text-xs">
            {["ALL", "CRITICAL", "HIGH", "MODERATE", "LOW"].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`h-9 rounded-lg border px-3 font-medium transition-colors cursor-pointer ${
                  filter === f
                    ? "border-[var(--accent-seal)]/50 bg-[var(--bg-surface-2)] text-[var(--accent-seal)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface-1)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </section>

        {/* Table */}
        {loading ? (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] p-10 text-center text-xs text-[var(--text-muted)]">
            Loading your audits from Supabase...
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface-1)] p-10 text-center">
            <FileWarning
              className="mx-auto h-7 w-7 text-[var(--text-muted)]"
              strokeWidth={1.5}
            />
            <p className="mt-3 text-sm font-semibold">No audits yet</p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Upload an Agreement of Sale PDF/image and broker call recording to
              run your first live Sarvam AI audit.
            </p>
            <button
              type="button"
              onClick={() => setCustomOpen(true)}
              className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-lg bg-[var(--text-primary)] px-4 text-xs font-semibold text-[var(--bg-canvas)] cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>New Audit</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-1)]">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-2)] text-[var(--text-secondary)]">
                  <th className="px-4 py-3 font-medium">Property</th>
                  <th className="px-4 py-3 font-medium">Risk</th>
                  <th className="px-4 py-3 font-medium">Hidden Fees</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-[var(--bg-surface-hover)] transition-colors"
                  >
                    <td className="px-4 py-3.5">
                      <p className="font-semibold">{item.title}</p>
                      <p className="text-[11px] text-[var(--text-secondary)]">
                        {item.location}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="rounded border border-[var(--accent-trap)]/30 bg-[var(--accent-trap-tint)] px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[var(--accent-trap)]">
                        {item.riskScore}/100 · {item.riskVerdict}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono tabular-nums text-[var(--accent-warn)]">
                      ₹{item.hiddenFeesInr.toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href={`/audit/${item.id}`}
                          className="inline-flex h-8 items-center gap-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface-2)] px-2.5 text-[11px] font-medium hover:bg-[var(--bg-surface-hover)]"
                        >
                          <ExternalLink className="h-3 w-3" strokeWidth={1.5} />
                          <span>Open</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => void handleDelete(item.id)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--accent-trap)] cursor-pointer"
                          aria-label="Delete audit"
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      <CustomDealModal
        open={customOpen}
        onClose={() => setCustomOpen(false)}
        onSubmit={(doc, audio) => void handleCustomDealSubmit(doc, audio)}
      />
    </div>
  );
}
