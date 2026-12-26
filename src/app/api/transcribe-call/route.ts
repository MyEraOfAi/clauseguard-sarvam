import { NextRequest, NextResponse } from "next/server";
import { SarvamApiError, transcribeCallWithSarvam } from "@/lib/sarvam/client";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  let auditId: string | null = null;
  const supabase = await createSupabaseServerClient();

  try {
    const formData = await req.formData();
    const audio = formData.get("audio");
    const rawAuditId = formData.get("auditId");
    auditId = typeof rawAuditId === "string" && rawAuditId ? rawAuditId : null;

    if (!(audio instanceof File)) {
      return NextResponse.json(
        {
          error: "Missing audio file in form-data field 'audio'.",
          code: "BAD_REQUEST",
          retryable: false,
        },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await audio.arrayBuffer());
    const { transcript, raw } = await transcribeCallWithSarvam(
      buffer,
      audio.name
    );

    if (supabase && auditId) {
      if (transcript.segments.length > 0) {
        await supabase.from("transcript_segments").insert(
          transcript.segments.map((seg) => ({
            audit_id: auditId,
            speaker: seg.speaker,
            start_sec: seg.startSeconds,
            end_sec: seg.endSeconds,
            text_tenglish: seg.text,
            text_en: seg.highlightReason ?? null,
          }))
        );
      }
      await supabase.from("audit_artifacts").insert({
        audit_id: auditId,
        kind: "raw_saaras",
        payload: raw as Record<string, unknown>,
      });
    }

    return NextResponse.json(transcript, {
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
      error instanceof Error ? error.message : "Failed to transcribe call";
    return NextResponse.json(
      { error: message, code: "TRANSCRIBE_ERROR", retryable: true },
      { status: 500 }
    );
  }
}
