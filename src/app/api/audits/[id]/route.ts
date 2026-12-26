import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const PatchAuditSchema = z.object({
  isPublic: z.boolean(),
});

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      {
        error: "Supabase is not configured.",
        code: "SUPABASE_NOT_CONFIGURED",
        retryable: false,
      },
      { status: 500 }
    );
  }

  const { data: audit, error } = await supabase
    .from("audits")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !audit) {
    return NextResponse.json(
      { error: "Audit not found", code: "NOT_FOUND", retryable: false },
      { status: 404 }
    );
  }

  const [claimsRes, segsRes, artifactsRes] = await Promise.all([
    supabase.from("audit_claims").select("*").eq("audit_id", id),
    supabase
      .from("transcript_segments")
      .select("*")
      .eq("audit_id", id)
      .order("start_sec", { ascending: true }),
    supabase
      .from("audit_artifacts")
      .select("*")
      .eq("audit_id", id)
      .eq("kind", "raw_vision")
      .limit(1),
  ]);

  return NextResponse.json({
    audit,
    claims: claimsRes.data ?? [],
    segments: segsRes.data ?? [],
    rawVision: artifactsRes.data?.[0]?.payload ?? null,
    mode: "live",
  });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      {
        error: "Supabase is not configured.",
        code: "SUPABASE_NOT_CONFIGURED",
        retryable: false,
      },
      { status: 500 }
    );
  }

  const body: unknown = await req.json();
  const parsed = PatchAuditSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid payload", code: "BAD_REQUEST", retryable: false },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("audits")
    .update({
      is_public: parsed.data.isPublic,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message ?? "Failed to update audit", code: "UPDATE_ERROR", retryable: true },
      { status: 500 }
    );
  }

  return NextResponse.json({ audit: data, mode: "live" });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      {
        error: "Supabase is not configured.",
        code: "SUPABASE_NOT_CONFIGURED",
        retryable: false,
      },
      { status: 500 }
    );
  }

  const { data: existing } = await supabase
    .from("audits")
    .select("doc_storage_path, audio_storage_path")
    .eq("id", id)
    .single();

  const pathsToDelete = [
    existing?.doc_storage_path as string | null,
    existing?.audio_storage_path as string | null,
  ].filter((p): p is string => Boolean(p));

  if (pathsToDelete.length > 0) {
    await supabase.storage.from("clauseguard-private").remove(pathsToDelete);
  }

  const { error } = await supabase.from("audits").delete().eq("id", id);
  if (error) {
    return NextResponse.json(
      { error: error.message, code: "DELETE_ERROR", retryable: true },
      { status: 500 }
    );
  }

  return NextResponse.json({ deleted: true, mode: "live" });
}
