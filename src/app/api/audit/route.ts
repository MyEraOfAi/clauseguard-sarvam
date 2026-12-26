import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auditClaimsWithSarvam, SarvamApiError } from "@/lib/sarvam/client";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { CallTranscript, ParsedDocument } from "@/types/audit";

const AuditRequestSchema = z.object({
  auditId: z.string().uuid().optional(),
  document: z.custom<ParsedDocument>(),
  transcript: z.custom<CallTranscript>(),
  docStoragePath: z.string().optional(),
  audioStoragePath: z.string().optional(),
});

export async function POST(req: NextRequest) {
  let auditId: string | undefined;
  const supabase = await createSupabaseServerClient();

  try {
    const body: unknown = await req.json();
    const parsed = AuditRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid audit payload",
          code: "BAD_REQUEST",
          retryable: false,
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    auditId = parsed.data.auditId;
    const { report, raw } = await auditClaimsWithSarvam(
      parsed.data.document,
      parsed.data.transcript
    );

    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const persistedId = auditId ?? report.reportId;
        await supabase.from("audits").upsert({
          id: auditId,
          user_id: user.id,
          title: parsed.data.document.projectTitle,
          location: parsed.data.document.location,
          mode: "live",
          status: "completed",
          risk_score: report.overallRiskScore,
          risk_level: report.riskVerdict,
          summary_en: report.summaryEn,
          summary_te: report.summaryTe,
          certificate_hash: report.certificateHash,
          doc_storage_path: parsed.data.docStoragePath ?? null,
          audio_storage_path: parsed.data.audioStoragePath ?? null,
          updated_at: new Date().toISOString(),
        });

        if (auditId && report.claims.length > 0) {
          await supabase.from("audit_claims").insert(
            report.claims.map((c) => ({
              audit_id: auditId,
              clause_ref: c.pdfClause.slice(0, 120),
              category: c.type,
              severity: report.riskVerdict.toLowerCase(),
              confidence: c.prismConfidence,
              needs_review: c.prismConfidence < 0.75,
              title_en: c.claim,
              title_te: c.explanationTe,
              explanation_en: c.explanationEn,
              explanation_te: c.explanationTe,
              contract_page: c.page,
            }))
          );
          await supabase.from("audit_artifacts").insert({
            audit_id: auditId,
            kind: "raw_audit",
            payload: raw as Record<string, unknown>,
          });
        }
        report.reportId = persistedId;
      }
    }

    return NextResponse.json(report, {
      status: 200,
      headers: { "X-ClauseGuard-Mode": "live" },
    });
  } catch (error) {
    if (supabase && auditId) {
      await supabase
        .from("audits")
        .update({ status: "failed", updated_at: new Date().toISOString() })
        .eq("id", auditId);
    }

    if (error instanceof SarvamApiError) {
      return NextResponse.json(
        {
          error: error.message,
          code: error.code,
          retryable: error.retryable,
        },
        { status: error.status }
      );
    }

    const message =
      error instanceof Error ? error.message : "Failed to run audit";
    return NextResponse.json(
      { error: message, code: "AUDIT_ERROR", retryable: true },
      { status: 500 }
    );
  }
}
