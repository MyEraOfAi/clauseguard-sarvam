import { NextRequest, NextResponse } from "next/server";
import { parseDocumentWithSarvam, SarvamApiError } from "@/lib/sarvam/client";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  let auditId: string | null = null;
  const supabase = await createSupabaseServerClient();

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const rawAuditId = formData.get("auditId");
    auditId = typeof rawAuditId === "string" && rawAuditId ? rawAuditId : null;

    if (!(file instanceof File)) {
      return NextResponse.json(
        {
          error: "Missing PDF/image file in form-data field 'file'.",
          code: "BAD_REQUEST",
          retryable: false,
        },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const { document, raw } = await parseDocumentWithSarvam(buffer, file.name);

    if (supabase && auditId) {
      await supabase.from("audit_artifacts").insert({
        audit_id: auditId,
        kind: "raw_vision",
        payload: raw as Record<string, unknown>,
      });
    }

    return NextResponse.json(document, {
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
      error instanceof Error ? error.message : "Failed to parse document";
    return NextResponse.json(
      { error: message, code: "PARSE_DOC_ERROR", retryable: true },
      { status: 500 }
    );
  }
}
